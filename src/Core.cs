using System.Diagnostics; using System.IO; using System.Text.Json; using System.Text.RegularExpressions; using Microsoft.Win32;
namespace GameBuddy;
/// Before/After yalnizca ekranda gosterim icin
public sealed record Result(bool Ok,string Code,double Before=0,double After=0);

/// Bir oyunun paketi. Yeni oyun eklemek: bundan tureyen bir sinif + web/<id>.js + Hub.All listesine bir satir.
public abstract class Pack {
  public abstract string Id{get;} public abstract string Title{get;}
  /// uzantisiz surec adlari; baslatilacak exe; kurulum klasoru adlari
  public abstract string[] Procs{get;} public abstract string Exe{get;} public abstract string[] Folders{get;}
  /// yalnizca oyun ondeyken calisan kisayollar (sanal tus kodlari); sira web paketindeki hk listesiyle ayni
  public virtual uint[] Keys=>[]; public virtual string Items=>"[]";
  public volatile int Pid; protected volatile bool stop; volatile string json="{}"; public string Json{get=>json;protected set=>json=value;}
  public volatile bool Live; public bool Fake; DateTime launchUntil;
  protected string Idle=>DateTime.Now<launchUntil?"launching":"closed";
  public abstract Task<Result> Exec(string op,int a);
  protected abstract void Loop(); protected virtual void StartFake(){} protected virtual void Closing(){}
  /// oyun acilirken verilecek secenekler ve acilmadan once yapilacak is
  protected virtual string Args=>""; protected virtual void BeforeLaunch(string exe){}
  public void Start(bool fake){ Fake=fake; if(fake){ Pid=1; Live=true; StartFake(); return; } new Thread(Loop){IsBackground=true,Name=Id}.Start(); }
  public void Stop(){ stop=true; if(!Fake)try{ Closing(); }catch{} }
  // --- oyunun yeri: kayitli yol > masaustu kisayolu > Steam/EA/Xbox/Epic klasorleri
  string? path; public bool Found=>path!=null;
  public string? Locate(){ if(path!=null&&File.Exists(path))return path; return path=Find(); }
  string? Find(){ var s=Store.Get("yol."+Id); if(s!=null&&File.Exists(s))return s;
    foreach(var dir in new[]{Environment.SpecialFolder.CommonDesktopDirectory,Environment.SpecialFolder.DesktopDirectory}.Select(Environment.GetFolderPath)) foreach(var f in Folders){ var l=Path.Combine(dir,f+".lnk"); if(!File.Exists(l))continue;
      try{ dynamic sh=Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell")!)!; string t=sh.CreateShortcut(l).TargetPath; if(File.Exists(t)&&t.EndsWith(".exe",StringComparison.OrdinalIgnoreCase))return t; }catch{} }
    foreach(var f in Folders) foreach(var hk in new[]{@"HKEY_LOCAL_MACHINE\SOFTWARE\WOW6432Node\EA Games\",@"HKEY_LOCAL_MACHINE\SOFTWARE\EA Games\"})try{ if(Registry.GetValue(hk+f,"Install Dir",null) is string d){ var p=Path.Combine(d,Exe); if(File.Exists(p))return p; } }catch{}
    foreach(var root in Roots()) foreach(var f in Folders) foreach(var sub in new[]{"","Content"}){ var p=Path.Combine(root,f,sub,Exe); if(File.Exists(p))return p; }
    return null; }
  static IEnumerable<string> Roots(){ var r=new List<string>();
    try{ if(Registry.GetValue(@"HKEY_CURRENT_USER\Software\Valve\Steam","SteamPath",null) is string st){ r.Add(Path.Combine(st,@"steamapps\common")); var v=Path.Combine(st,@"steamapps\libraryfolders.vdf"); if(File.Exists(v))foreach(Match m in Regex.Matches(File.ReadAllText(v),"\"path\"\\s+\"([^\"]+)\""))r.Add(Path.Combine(m.Groups[1].Value.Replace(@"\\",@"\"),@"steamapps\common")); } }catch{}
    try{ foreach(var d in DriveInfo.GetDrives().Where(d=>d.DriveType==DriveType.Fixed&&d.IsReady)) foreach(var s in new[]{"XboxGames","Xbox","Games","EA Games","Origin Games","Epic Games","SteamLibrary\\steamapps\\common",@"Program Files\EA Games",@"Program Files (x86)\EA Games",@"Program Files (x86)\Origin Games",@"Program Files\Epic Games"})r.Add(Path.Combine(d.Name,s)); }catch{}
    return r; }
  public void Choose(string p){ path=p; Store.Set("yol."+Id,p); }
  /// acik oyunun klasorunden yukari cikip baslatici exe'yi ogrenir
  public void Learn(){ if(path!=null||Fake)return; try{ using var p=Process.GetProcessById(Pid); var d=Path.GetDirectoryName(p.MainModule!.FileName); for(int i=0;i<5&&d!=null;i++,d=Path.GetDirectoryName(d)){ var e=Path.Combine(d,Exe); if(File.Exists(e)){Choose(e);return;} } }catch{} }
  public bool Launch(){ if(Pid!=0)return true; var p=Locate(); if(p==null)return false; BeforeLaunch(p); Process.Start(new ProcessStartInfo(p){Arguments=Args,UseShellExecute=true,WorkingDirectory=Path.GetDirectoryName(p)!})?.Dispose(); launchUntil=DateTime.Now.AddSeconds(90); return true; }
}

/// Kucuk ayar dosyasi: %LOCALAPPDATA%\GameBuddy\ayar.json
static class Store {
  public static readonly string Dir=
#if ONIZLEME
    Path.Combine(AppContext.BaseDirectory,"veri"); // deneme surumu gercek ayarlara dokunmaz
#else
    Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"GameBuddy");
#endif
  static readonly string F=Path.Combine(Dir,"ayar.json"); static readonly object gate=new(); static Dictionary<string,string>? d;
  static Dictionary<string,string> D{ get{ if(d==null)try{ d=JsonSerializer.Deserialize<Dictionary<string,string>>(File.ReadAllText(F)); }catch{} return d??=[]; } }
  public static string? Get(string k){ lock(gate)return D.GetValueOrDefault(k); }
  public static void Set(string k,string v){ lock(gate){ D[k]=v; try{ Directory.CreateDirectory(Dir); File.WriteAllText(F,JsonSerializer.Serialize(D)); }catch(Exception e) when(e is IOException or UnauthorizedAccessException){} } }
}

/// Paketleri tutar, acilan oyunu fark eder, pencere ile telefona ayni durumu verir.
public sealed class Hub {
  static Pack[] All()=>[
#if !TEK || TEK_TOW2
    new Tow2(),
#endif
#if !TEK || TEK_MEC
    new Mec(),
#endif
#if !TEK || TEK_WIT3
    new Wit3(),
#endif
#if !TEK || TEK_NIV
    new Niv(),
#endif
#if !TEK || TEK_ST2
    new St2(),
#endif
#if !TEK || TEK_DXMD
    new Dxmd(),
#endif
#if !TEK || TEK_SH2
    new Sh2(),
#endif
#if !TEK || TEK_ECHO
    new Echo(),
#endif
#if !TEK || TEK_SKY
    new Sky(),
#endif
#if !TEK || TEK_SOTR
    new Sotr(),
#endif
#if !TEK || TEK_CP77
    new Cp77(),
#endif
#if !TEK || TEK_MIL
    new Mil(),
#endif
#if !TEK || TEK_IND
    new Ind(),
#endif
#if !TEK || TEK_SIN
    new Sin(),
#endif
#if !TEK || TEK_CTRL
    new Ctrl(),
#endif
#if !TEK || TEK_REPO
    new Repo(),
#endif
#if !TEK || TEK_SCH1
    new Sch1(),
#endif
  ];
  public readonly Pack[] Packs=All(); readonly object gate=new(); Pack? active; int n; volatile bool stop; public readonly bool Fake;
  public Pack? Active{get{lock(gate)return active;}} public bool Single=>Packs.Length==1;
  public static string AppName=>
#if TEK
    All()[0].Title+" Trainer";
#else
    "GameBuddy";
#endif
  public Hub(bool fake){ Fake=fake; if(Single)active=Packs[0]; foreach(var p in Packs)p.Start(fake); if(!fake)new Thread(Watch){IsBackground=true,Name="izle"}.Start(); Task.Run(()=>{ foreach(var p in Packs)p.Locate(); }); }
  void Watch(){ while(!stop){ try{ var seen=new Dictionary<string,int>(StringComparer.OrdinalIgnoreCase); foreach(var p in Process.GetProcesses()){ seen[p.ProcessName]=p.Id; p.Dispose(); }
        foreach(var k in Packs){ int pid=k.Procs.Select(x=>seen.GetValueOrDefault(x)).FirstOrDefault(x=>x!=0); bool opened=pid!=0&&k.Pid==0; k.Pid=pid; if(opened){ Open(k); k.Learn(); } } }catch(Exception e) when(e is InvalidOperationException or System.ComponentModel.Win32Exception){} Thread.Sleep(600); } }
  public void Open(Pack? p){ lock(gate){ if(Single||active==p)return; active=p; n++; } }
  public bool Open(int i){ if(i<-1||i>=Packs.Length)return false; Open(i<0?null:Packs[i]); return true; }
  public Pack? Get(string id)=>Packs.FirstOrDefault(p=>p.Id==id);
  public string Json{ get{ var a=Active; return $"{{\"active\":\"{a?.Id}\",\"single\":{(Single?"true":"false")},\"lib\":{JsonSerializer.Serialize(Packs.Select(p=>new{id=p.Id,title=p.Title,run=p.Pid!=0&&!Fake,found=p.Found}))},\"game\":{a?.Json??"null"}}}"; } }
  public async Task<Result> Exec(string g,string op,int a){ if(op=="open")return new(Open(a),"done"); var p=Get(g); return p==null?new(false,"bad"):await p.Exec(op,a); }
  public void Stop(){ stop=true; foreach(var p in Packs)p.Stop(); }
}
