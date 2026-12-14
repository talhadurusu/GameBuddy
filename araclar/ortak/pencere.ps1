param([long]$h,[string]$out) # yalnizca verilen pencerenin resmini alir (baska pencere gorunmez)
Add-Type -AssemblyName System.Drawing
Add-Type @'
using System;using System.Runtime.InteropServices;public class Pw{[StructLayout(LayoutKind.Sequential)]public struct R{public int l,t,r,b;}[DllImport("user32.dll")]public static extern bool GetWindowRect(IntPtr h,out R r);[DllImport("user32.dll")]public static extern bool PrintWindow(IntPtr h,IntPtr dc,uint f);[DllImport("user32.dll")]public static extern bool SetProcessDPIAware();}
'@
[void][Pw]::SetProcessDPIAware(); $r=New-Object Pw+R; [void][Pw]::GetWindowRect([IntPtr]$h,[ref]$r); $w=$r.r-$r.l; $v=$r.b-$r.t; "$w x $v"
$b=New-Object Drawing.Bitmap $w,$v; $g=[Drawing.Graphics]::FromImage($b); $d=$g.GetHdc(); [Pw]::PrintWindow([IntPtr]$h,$d,2); $g.ReleaseHdc($d)
$s=[Math]::Min(1,1100/$w); (New-Object Drawing.Bitmap $b,([int]($w*$s)),([int]($v*$s))).Save($out)
