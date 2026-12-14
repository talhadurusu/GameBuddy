param([long]$h,[int]$x,[int]$y) # yalnizca verilen pencereye tiklama iletisi yollar, fareyi oynatmaz
Add-Type @'
using System;using System.Runtime.InteropServices;public class Tk{[DllImport("user32.dll")]public static extern bool PostMessage(IntPtr h,uint m,IntPtr w,IntPtr l);}
'@
$l=[IntPtr](($y -shl 16) -bor $x); foreach($m in @(0x200,0),@(0x201,1),@(0x202,0)){ [void][Tk]::PostMessage([IntPtr]$h,$m[0],[IntPtr]$m[1],$l); Start-Sleep -Milliseconds 150 }
