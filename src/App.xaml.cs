using System.IO; using System.Windows;
namespace GameBuddy; public partial class App : Application {
  Mutex? one;
  protected override void OnStartup(StartupEventArgs e){ base.OnStartup(e);
#if ONIZLEME
    if(e.Args.Contains("--sunucu")){ ShutdownMode=ShutdownMode.OnExplicitShutdown; var hub=new Hub(true); var r=new Remote(hub,GameBuddy.MainWindow.Page(),!e.Args.Contains("--http"),e.Args.Contains("--kisa")?8:900); r.Start(System.Net.IPAddress.Loopback); // yalnizca test: pencere acmadan sunucu
      string P(string n)=>Path.Combine(AppContext.BaseDirectory,n); var tm=new System.Windows.Threading.DispatcherTimer{Interval=TimeSpan.FromMilliseconds(100)};
      tm.Tick+=(_,_)=>{ try{ foreach(var c in new[]{"allow","deny","kick"}) if(File.Exists(P(c))){ int id=int.Parse(File.ReadAllText(P(c))); File.Delete(P(c)); if(c=="kick")r.Kick(id); else r.Answer(id,c=="allow"); } File.WriteAllText(P("sunucu.json"),System.Text.Json.JsonSerializer.Serialize(r.Info)); }catch(Exception x) when(x is IOException or FormatException){} }; tm.Start(); return; }
    if(e.Args.Contains("--mec")){ Task.Run(()=>MecTest.Run(Path.Combine(AppContext.BaseDirectory,"mec.txt"))).ContinueWith(_=>Dispatcher.Invoke(Shutdown)); ShutdownMode=ShutdownMode.OnExplicitShutdown; return; }
#endif
    one=new Mutex(true,"Local\\"+Hub.AppName,out bool first); if(!first){ var w=W.FindWindow(null,Hub.AppName); if(w!=0){ W.ShowWindow(w,9); W.SetForegroundWindow(w); } Shutdown(); return; }
    new MainWindow(e.Args.Contains("--onizleme")).Show(); }
}
