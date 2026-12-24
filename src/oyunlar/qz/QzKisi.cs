namespace GameBuddy;

/// Insanlar: kayittaki NPC listesi (QzNPCData), muayenedeki kisi ve bolgedeki enfekteliler.
/// Native ID alani kullanilmaz: kayit kimligi -> aktor eslesmesi NPCManager.GetNPCFromID ile kurulur.
public sealed partial class Qz {
    sealed record Person(int Id, int Role, ulong Data);

    // EQzCvNPCState.Inspection ve EQzNpcRole degerleri
    const byte InInspection = 5;
    const int Ill = 1, Virus = 2, QuarantineZombie = 4, UvVirus = 5, NoRole = 7;
    const int CallBudget = 30;

    readonly List<Person> people = [];
    readonly Dictionary<int, ulong> actorOf = [];
    readonly HashSet<(int, ulong)> marked = [];
    int who, symptomCount, markedCount, infected = -1;
    ulong target;
    Person? targetPerson;
    List<ulong> unmarked = [];
    DateTime inspectT, infectedT, missingT;

    void ForgetPeople() {
        people.Clear();
        actorOf.Clear();
        marked.Clear();
        unmarked = [];
        target = 0;
        targetPerson = null;
        who = symptomCount = markedCount = 0;
        infected = -1;
        inspectT = infectedT = missingT = default;
    }

    void ReadPeople(Ue u, Bellek m, DateTime now) {
        if (!u.Alive(npcManager)) {
            who = symptomCount = markedCount = 0;
            infected = -1;
            return;
        }
        if (now >= listT) {
            listT = now.AddSeconds(1);
            ReadRegistry(u, m);
        }
        // bulunamayan kimlikler arada bir yeniden sorulur (kisi sonradan sahneye gelebilir)
        if (now >= missingT) {
            missingT = now.AddSeconds(5);
            foreach (var id in actorOf.Where(x => x.Value == 0).Select(x => x.Key).ToList())
                actorOf.Remove(id);
        }
        int budget = CallBudget;
        if (now >= inspectT) {
            inspectT = now.AddSeconds(1);
            ReadInspected(u, m, ref budget);
        }
        if (now >= infectedT) {
            infectedT = now.AddSeconds(2);
            infected = CountInfected(u, ref budget);
        }
    }

    static bool IsInfected(int role) => role is Virus or QuarantineZombie or UvVirus;

    /// SaveObject.Registry: yalnizca kimlik ve rol okunur (oge cok buyuk)
    void ReadRegistry(Ue u, Bellek m) {
        people.Clear();
        ulong st = u.Class("QzNPCData"), prof = u.Class("QzStaticProfile"), dyn = u.Class("QzNPCDynamicData");
        var a = u.At(save, "Registry");
        int id = u.Off(st, "ID"), profile = u.Off(st, "Profile"), dynamic = u.Off(st, "DynamicData");
        int role = u.Off(prof, "Role"), newRole = u.Off(dyn, "NewRole");
        if (a == 0 || st == 0 || id < 0 || profile < 0 || dynamic < 0 || role < 0 || newRole < 0)
            return;
        int stride = u.Size(st), n = m.Val<int>(a + 8);
        var data = m.Ptr(a);
        if (data == 0 || n is <= 0 or > 5000 || stride is <= 0 or > 0x10000)
            return;
        for (int i = 0; i < n; i++) {
            var e = data + (ulong)i * (ulong)stride;
            if (!m.Get(e + (ulong)id, out int key))
                continue;
            int changed = m.Val<byte>(e + (ulong)(dynamic + newRole));
            int r = changed != NoRole ? changed : m.Val<byte>(e + (ulong)(profile + role));
            people.Add(new(key, r, e));
        }
    }

    /// kimligin sahnedeki aktoru; 0 = yok, null = cagri hakki bitti
    ulong? ActorOf(Ue u, int id, ref int budget) {
        if (actorOf.TryGetValue(id, out var o) && (o == 0 || u.Alive(o)))
            return o;
        if (budget <= 0)
            return null;
        budget--;
        return actorOf[id] = RetObj(npcManager, "GetNPCFromID", ("ID", id));
    }

    bool Living(ulong actor) => Ret(actor, "IsAlive", out var off) is { } r && r[off] != 0;

    ulong Inspected(Ue u, Bellek m) {
        var o = u.Obj(quarantine, "NPCInInspection");
        if (u.Alive(o))
            return o;
        var list = Objects(m, Ret(npcManager, "GetNPCFromState", out var off, ("State", InInspection)), off);
        return list.FirstOrDefault(u.Alive);
    }

    /// islevin dondurdugu nesne dizisi (TArray): isaretci ve sayi parametre alaninda, ogeler oyunda
    static List<ulong> Objects(Bellek m, byte[]? r, int off) {
        var list = new List<ulong>();
        if (r == null || off < 0 || off + 12 > r.Length)
            return list;
        var data = BitConverter.ToUInt64(r, off);
        int n = BitConverter.ToInt32(r, off + 8);
        for (int i = 0; data != 0 && i < n && n <= 500; i++)
            list.Add(m.Val<ulong>(data + (ulong)i * 8));
        return list;
    }

    void ReadInspected(Ue u, Bellek m, ref int budget) {
        var actor = Inspected(u, m);
        if (actor != target) {
            target = actor;
            targetPerson = null;
        }
        unmarked = [];
        who = symptomCount = markedCount = 0;
        if (actor == 0 || !Living(actor))
            return;
        var id = targetPerson?.Id;
        targetPerson = id == null ? null : people.FirstOrDefault(p => p.Id == id);
        // en yeni kayitlardan geriye dogru aranir
        for (int i = people.Count - 1; targetPerson == null && i >= 0; i--) {
            var o = ActorOf(u, people[i].Id, ref budget);
            if (o == actor)
                targetPerson = people[i];
            else if (o == null)
                return;
        }
        if (targetPerson == null)
            return;
        who = IsInfected(targetPerson.Role) ? 3 : targetPerson.Role == Ill ? 2 : 1;
        ReadSymptoms(u, m, actor, targetPerson);
    }

    void ReadSymptoms(Ue u, Bellek m, ulong actor, Person person) {
        ulong dyn = u.Class("QzNPCDynamicData"), sym = u.Class("QzNPCSymptom");
        int dynamic = u.Off("QzNPCData", "DynamicData"), list = u.Off(dyn, "Symptoms"), tag = u.Off(sym, "Symptom");
        if (dynamic < 0 || list < 0 || tag < 0)
            return;
        var a = person.Data + (ulong)(dynamic + list);
        var data = m.Ptr(a);
        int n = m.Val<int>(a + 8), stride = u.Size(sym);
        if (data == 0 || n is <= 0 or > 64 || stride is <= 0 or > 1024)
            return;
        var done = Objects(m, Ret(actor, "GetMarkSymptoms", out var off), off);
        for (int i = 0; i < n; i++) {
            var t = m.Val<ulong>(data + (ulong)(i * stride + tag));
            if (t == 0)
                continue;
            symptomCount++;
            if (done.Contains(t))
                markedCount++;
            else
                unmarked.Add(t);
        }
    }

    /// bolgedeki yasayan enfekteliler; hepsi sorulmadiysa -1
    int CountInfected(Ue u, ref int budget) {
        if (people.Count == 0)
            return -1;
        int n = 0;
        bool all = true;
        foreach (var p in people.Where(p => IsInfected(p.Role))) {
            var o = ActorOf(u, p.Id, ref budget);
            if (o == null)
                all = false;
            else if (o != 0 && Living(o.Value))
                n++;
        }
        return all ? n : -1;
    }

    /// muayenedeki kisinin isaretlenmemis belirtilerini isaretler (kisi ve belirti basina bir kez)
    void MarkAll(Ue u) {
        var p = targetPerson;
        if (p == null || !u.Alive(target))
            return;
        foreach (var t in unmarked)
            if (!marked.Contains((p.Id, t)) && Call(target, "MarkSymptom", ("Symptom", t)) != null)
                marked.Add((p.Id, t));
    }
}
