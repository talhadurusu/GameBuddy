#if ONIZLEME
using System.IO; using System.Diagnostics; using System.Text;
namespace GameBuddy;
/// Yalnizca onizleme derlemesinde: sahte oyun surecine (test/sahte_mec.c) karsi bellek kodunu dener.
static class MecTest { public static async Task Run(string o){ var s=new StringBuilder(); try{ var m=new Mec(); var p=Process.GetProcessesByName("MirrorsEdgeCatalyst").Single(); m.Start(false); m.Pid=p.Id; async Task D(string op,int a){ s.AppendLine($"{op} {a}: {await m.Exec(op,a)}"); }
    for(int i=0;i<100&&!m.Json.Contains("\"mxp\":true");i++)await Task.Delay(100); s.AppendLine(m.Json); await D("mup",0); await D("mundo",0); await D("msave",0); await D("mup",0); await D("mgoto",0); await D("mxp",500); await D("mxp",29000); await D("mxp",1); await D("mhp",1); await D("mfocus",1); await D("mup",7); await D("yok",0);
    await Task.Delay(1500); s.AppendLine(m.Json); p.Kill(); await Task.Delay(1200); s.AppendLine(m.Json); s.AppendLine("kapaliyken "+await m.Exec("mhp",1)); m.Stop(); }catch(Exception e){ s.AppendLine(e.ToString()); } File.WriteAllText(o,s.ToString()); } }
#endif
