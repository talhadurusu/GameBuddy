using System.IO;
using System.Runtime.InteropServices;
using System.Text;

namespace GameBuddy;

static class Injector {
    public static void Inject(int pid, string ad = "tow2.dll") {
        string dll = Path.Combine(AppContext.BaseDirectory, ad);
        if (!File.Exists(dll))
            throw new Exception(ad + " bulunamadı");
        nint h = W.OpenProcess(0x43A, false, pid);
        if (h == 0)
            throw new Exception("yönetici olarak çalıştır");
        try {
            var b = Encoding.Unicode.GetBytes(dll + "\0");
            nint m = W.VirtualAllocEx(h, 0, (nuint)b.Length, 0x3000, 4);
            if (m == 0 || !W.WriteProcessMemory(h, m, b, (nuint)b.Length, out _))
                throw new Exception("bellek yazılamadı");
            nint t = W.CreateRemoteThread(h, 0, 0, W.GetProcAddress(W.GetModuleHandle("kernel32.dll"), "LoadLibraryW"), m, 0, 0);
            if (t == 0)
                throw new Exception("DLL yüklenemedi");
            W.WaitForSingleObject(t, 5000);
            W.GetExitCodeThread(t, out uint x);
            W.CloseHandle(t);
            if (x == 0)
                throw new Exception("DLL engellendi (antivirüs?)");
        } finally {
            W.CloseHandle(h);
        }
    }
}

static class W {
    [DllImport("dwmapi")] public static extern int DwmSetWindowAttribute(nint h, int a, ref int v, int s);
    [DllImport("user32", CharSet = CharSet.Unicode)] public static extern uint RegisterWindowMessage(string s);
    [DllImport("user32")] public static extern nint GetForegroundWindow();
    [DllImport("user32")] public static extern bool UnregisterHotKey(nint h, int id);
    [DllImport("user32")] public static extern bool RegisterHotKey(nint h, int id, uint m, uint k);
    [DllImport("user32", EntryPoint = "SendMessageTimeoutW")] public static extern nint SendMessageTimeout(nint h, uint m, nint w, nint l, uint f, uint t, out nint r);
    delegate bool EP(nint h, nint l);

    [DllImport("user32")] static extern bool EnumWindows(EP e, nint l);
    [DllImport("user32")] public static extern uint GetWindowThreadProcessId(nint h, out int p);
    [DllImport("user32")] static extern bool IsWindowVisible(nint h);
    [DllImport("user32", CharSet = CharSet.Unicode)] static extern int GetClassName(nint h, StringBuilder s, int n);

    public static nint Find(int pid, string cls = "UnrealWindow") {
        nint f = 0;
        EnumWindows((h, _) => {
            GetWindowThreadProcessId(h, out int p);
            if (p != pid || !IsWindowVisible(h))
                return true;
            var s = new StringBuilder(64);
            GetClassName(h, s, 64);
            if (s.ToString() != cls)
                return true;
            f = h;
            return false;
        }, 0);
        return f;
    }

    /// oyunun herhangi bir gorunur ana penceresi
    public static nint Find2(int pid) {
        nint f = 0;
        EnumWindows((h, _) => {
            GetWindowThreadProcessId(h, out int p);
            if (p != pid || !IsWindowVisible(h))
                return true;
            f = h;
            return false;
        }, 0);
        return f;
    }

    [DllImport("kernel32", SetLastError = true)] public static extern nint OpenProcess(uint a, bool i, int p);
    [DllImport("kernel32")] public static extern bool CloseHandle(nint h);
    [DllImport("kernel32")] public static extern nint VirtualAllocEx(nint h, nint a, nuint s, uint t, uint p);
    [DllImport("kernel32")] public static extern bool WriteProcessMemory(nint h, nint a, byte[] b, nuint s, out nuint w);
    [DllImport("kernel32")] public static extern unsafe bool ReadProcessMemory(nint h, ulong a, byte* b, nuint s, out nuint r);
    [DllImport("kernel32")] public static extern unsafe bool WriteProcessMemory(nint h, ulong a, byte* b, nuint s, out nuint w);

    [StructLayout(LayoutKind.Sequential)]
    public struct MBI {
        public ulong Base, AllocBase;
        public uint AllocProtect, A;
        public ulong Size;
        public uint State, Protect, Type, B;
    }

    [DllImport("kernel32")] public static extern nuint VirtualQueryEx(nint h, ulong a, out MBI m, nuint s);
    [DllImport("winmm")] public static extern uint timeBeginPeriod(uint p);
    [DllImport("winmm")] public static extern uint timeEndPeriod(uint p);
    [DllImport("user32", CharSet = CharSet.Unicode)] public static extern nint FindWindow(string? c, string t);
    [DllImport("user32")] public static extern bool SetForegroundWindow(nint h);
    [DllImport("user32")] public static extern bool ShowWindow(nint h, int c);

    public static int FgPid() {
        GetWindowThreadProcessId(GetForegroundWindow(), out int p);
        return p;
    }

    [DllImport("kernel32")] public static extern nint CreateRemoteThread(nint h, nint a, nuint s, nint f, nint p, uint c, nint i);
    [DllImport("kernel32", CharSet = CharSet.Unicode)] public static extern nint GetModuleHandle(string s);
    [DllImport("kernel32", CharSet = CharSet.Ansi)] public static extern nint GetProcAddress(nint h, string s);
    [DllImport("kernel32")] public static extern uint WaitForSingleObject(nint h, uint t);
    [DllImport("kernel32")] public static extern bool GetExitCodeThread(nint h, out uint c);
}
