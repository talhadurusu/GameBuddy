// IlOku: salt okunur .NET derleme cozumleyici (yalniz System.Reflection.Metadata).
// sinif <dll> <regex> | il <dll> <Tip> [yontem regex] | ara <dll> <regex>
using System.Collections.Immutable;
using System.Reflection;
using System.Reflection.Emit;
using System.Reflection.Metadata;
using System.Reflection.Metadata.Ecma335;
using System.Reflection.PortableExecutable;
using System.Text;
using System.Text.RegularExpressions;

if (args.Length < 3) { Console.WriteLine("sinif <dll> <regex> | il <dll> <Tip> [yontem regex] | ara <dll> <regex>"); return; }
Console.OutputEncoding = Encoding.UTF8;
using var pe = new PEReader(File.OpenRead(args[1]));
var md = pe.GetMetadataReader();
var C = new Cozum(md);
var rx = new Regex(args[2], RegexOptions.IgnoreCase);
switch (args[0]) {
    case "sinif": foreach (var t in md.TypeDefinitions) { var n = C.TipAdi(t); if (rx.IsMatch(n)) C.SinifYaz(t); } break;
    case "il": {
        var mr = args.Length > 3 ? new Regex(args[3], RegexOptions.IgnoreCase) : null;
        foreach (var t in md.TypeDefinitions) {
            if (!Regex.IsMatch(C.TipAdi(t), "^(" + args[2] + ")$") && C.TipAdi(t) != args[2]) continue;
            foreach (var mh in md.GetTypeDefinition(t).GetMethods()) {
                var m = md.GetMethodDefinition(mh);
                if (mr != null && !mr.IsMatch(md.GetString(m.Name))) continue;
                C.IlYaz(pe, mh);
            }
        }
        break;
    }
    case "ara":
        foreach (var t in md.TypeDefinitions)
            foreach (var mh in md.GetTypeDefinition(t).GetMethods()) {
                var m = md.GetMethodDefinition(mh);
                if (m.RelativeVirtualAddress == 0) continue;
                var hits = new List<string>();
                C.Gez(pe, mh, (op, s) => { if (rx.IsMatch(s)) hits.Add(s); });
                if (hits.Count > 0) Console.WriteLine($"{C.TipAdi(t)}::{md.GetString(m.Name)}  <- {string.Join(" | ", hits.Distinct().Take(4))}");
            }
        break;
}

class Cozum {
    readonly MetadataReader md;
    static readonly Dictionary<ushort, OpCode> Ops = new();
    static Cozum() {
        foreach (var f in typeof(OpCodes).GetFields(BindingFlags.Public | BindingFlags.Static))
            if (f.GetValue(null) is OpCode o) Ops[(ushort)o.Value] = o;
    }
    public Cozum(MetadataReader m) { md = m; }

    // ---- tur adlari ----
    public string TipAdi(TypeDefinitionHandle h) {
        var t = md.GetTypeDefinition(h);
        var d = t.GetDeclaringType();
        var ad = md.GetString(t.Name);
        if (!d.IsNil) return TipAdi(d) + "+" + ad;
        var ns = md.GetString(t.Namespace);
        return ns.Length > 0 ? ns + "." + ad : ad;
    }
    string TipRef(EntityHandle h) {
        switch (h.Kind) {
            case HandleKind.TypeDefinition: return TipAdi((TypeDefinitionHandle)h);
            case HandleKind.TypeReference: {
                var r = md.GetTypeReference((TypeReferenceHandle)h);
                var ad = md.GetString(r.Name);
                if (r.ResolutionScope.Kind == HandleKind.TypeReference) return TipRef((TypeReferenceHandle)r.ResolutionScope) + "+" + ad;
                var ns = md.GetString(r.Namespace);
                return ns.Length > 0 ? ns + "." + ad : ad;
            }
            case HandleKind.TypeSpecification:
                return md.GetTypeSpecification((TypeSpecificationHandle)h).DecodeSignature(Sig, null);
        }
        return "?" + h.Kind;
    }
    class SigDec : ISignatureTypeProvider<string, object?> {
        public Cozum C = null!;
        public string GetPrimitiveType(PrimitiveTypeCode t) => t switch {
            PrimitiveTypeCode.Boolean => "bool", PrimitiveTypeCode.Byte => "byte", PrimitiveTypeCode.SByte => "sbyte",
            PrimitiveTypeCode.Int16 => "short", PrimitiveTypeCode.UInt16 => "ushort", PrimitiveTypeCode.Int32 => "int",
            PrimitiveTypeCode.UInt32 => "uint", PrimitiveTypeCode.Int64 => "long", PrimitiveTypeCode.UInt64 => "ulong",
            PrimitiveTypeCode.Single => "float", PrimitiveTypeCode.Double => "double", PrimitiveTypeCode.String => "string",
            PrimitiveTypeCode.Object => "object", PrimitiveTypeCode.Char => "char", PrimitiveTypeCode.Void => "void",
            PrimitiveTypeCode.IntPtr => "nint", PrimitiveTypeCode.UIntPtr => "nuint", PrimitiveTypeCode.TypedReference => "typedref", _ => t.ToString() };
        public string GetTypeFromDefinition(MetadataReader r, TypeDefinitionHandle h, byte k) => C.TipAdi(h);
        public string GetTypeFromReference(MetadataReader r, TypeReferenceHandle h, byte k) => C.TipRef(h);
        public string GetTypeFromSpecification(MetadataReader r, object? c, TypeSpecificationHandle h, byte k) => C.TipRef(h);
        public string GetSZArrayType(string e) => e + "[]";
        public string GetArrayType(string e, ArrayShape s) => e + "[" + new string(',', s.Rank - 1) + "]";
        public string GetByReferenceType(string e) => e + "&";
        public string GetPointerType(string e) => e + "*";
        public string GetGenericInstantiation(string g, ImmutableArray<string> a) => g + "<" + string.Join(",", a) + ">";
        public string GetGenericTypeParameter(object? c, int i) => "!" + i;
        public string GetGenericMethodParameter(object? c, int i) => "!!" + i;
        public string GetFunctionPointerType(MethodSignature<string> s) => "fnptr";
        public string GetModifiedType(string m, string u, bool r) => u;
        public string GetPinnedType(string e) => e + " pinned";
    }
    SigDec? sig; SigDec Sig => sig ??= new SigDec { C = this };

    string Uye(EntityHandle h) {
        switch (h.Kind) {
            case HandleKind.MethodDefinition: {
                var m = md.GetMethodDefinition((MethodDefinitionHandle)h);
                return TipAdi(m.GetDeclaringType()) + "::" + md.GetString(m.Name) + Imza(m.DecodeSignature(Sig, null));
            }
            case HandleKind.MemberReference: {
                var m = md.GetMemberReference((MemberReferenceHandle)h);
                var ad = TipRef(m.Parent) + "::" + md.GetString(m.Name);
                if (m.GetKind() == MemberReferenceKind.Method) return ad + Imza(m.DecodeMethodSignature(Sig, null));
                return ad + " : " + m.DecodeFieldSignature(Sig, null);
            }
            case HandleKind.FieldDefinition: {
                var f = md.GetFieldDefinition((FieldDefinitionHandle)h);
                return TipAdi(f.GetDeclaringType()) + "::" + md.GetString(f.Name) + " : " + f.DecodeSignature(Sig, null);
            }
            case HandleKind.MethodSpecification: {
                var ms = md.GetMethodSpecification((MethodSpecificationHandle)h);
                var a = ms.DecodeSignature(Sig, null);
                return Uye(ms.Method) + "<" + string.Join(",", a) + ">";
            }
            case HandleKind.StandaloneSignature: return "sig";
        }
        return TipRef(h);
    }
    static string Imza(MethodSignature<string> s) => "(" + string.Join(", ", s.ParameterTypes) + ") : " + s.ReturnType;

    // ---- sinif dokumu ----
    public void SinifYaz(TypeDefinitionHandle h) {
        var t = md.GetTypeDefinition(h);
        string bt = t.BaseType.IsNil ? "-" : TipRef(t.BaseType);
        var ifs = t.GetInterfaceImplementations().Select(i => TipRef(md.GetInterfaceImplementation(i).Interface)).ToList();
        var kind = (t.Attributes & TypeAttributes.Interface) != 0 ? "interface" : bt == "System.Enum" ? "enum" : "class";
        Console.WriteLine($"\n== {kind} {TipAdi(h)} : {bt}{(ifs.Count > 0 ? ", " + string.Join(", ", ifs) : "")}");
        foreach (var fh in t.GetFields()) {
            var f = md.GetFieldDefinition(fh); var a = f.Attributes;
            var acc = (a & FieldAttributes.FieldAccessMask) switch { FieldAttributes.Public => "public", FieldAttributes.Private => "private", FieldAttributes.Family => "protected", FieldAttributes.Assembly => "internal", _ => "other" };
            string cv = "";
            if ((a & FieldAttributes.HasDefault) != 0) {
                try { var c = md.GetConstant(f.GetDefaultValue()); var r = md.GetBlobReader(c.Value); cv = " = " + (c.TypeCode == ConstantTypeCode.String ? "\"" + r.ReadUTF16(r.Length) + "\"" : r.ReadConstant(c.TypeCode)); } catch { }
            }
            var sig = f.DecodeSignature(Sig, null);
            Console.WriteLine($"  F {acc}{((a & FieldAttributes.Static) != 0 ? " static" : "")}{((a & FieldAttributes.Literal) != 0 ? " const" : "")} {sig} {md.GetString(f.Name)}{cv}");
        }
        foreach (var ph in t.GetProperties()) {
            var p = md.GetPropertyDefinition(ph); var s = p.DecodeSignature(Sig, null); var ac = p.GetAccessors();
            Console.WriteLine($"  P {s.ReturnType} {md.GetString(p.Name)} {{{(ac.Getter.IsNil ? "" : " get;")}{(ac.Setter.IsNil ? "" : " set;")} }}");
        }
        foreach (var mh in t.GetMethods()) {
            var m = md.GetMethodDefinition(mh); var a = m.Attributes;
            var acc = (a & MethodAttributes.MemberAccessMask) switch { MethodAttributes.Public => "public", MethodAttributes.Private => "private", MethodAttributes.Family => "protected", MethodAttributes.Assembly => "internal", _ => "other" };
            var gp = m.GetGenericParameters().Count;
            var attrs = string.Join(",", m.GetCustomAttributes().Select(c => AttrAdi(md.GetCustomAttribute(c))));
            Console.WriteLine($"  M {acc}{((a & MethodAttributes.Static) != 0 ? " static" : "")}{((a & MethodAttributes.Virtual) != 0 ? " virtual" : "")} {md.GetString(m.Name)}{(gp > 0 ? "<" + gp + ">" : "")}{Imza(m.DecodeSignature(Sig, null))}{(attrs.Length > 0 ? "  [" + attrs + "]" : "")}");
        }
        foreach (var n in t.GetNestedTypes()) Console.WriteLine("  N " + TipAdi(n));
    }
    string AttrAdi(CustomAttribute c) {
        var s = c.Constructor.Kind == HandleKind.MemberReference ? TipRef(md.GetMemberReference((MemberReferenceHandle)c.Constructor).Parent)
              : TipAdi(md.GetMethodDefinition((MethodDefinitionHandle)c.Constructor).GetDeclaringType());
        try { // yalniz dizge argumanlari (Command("ad") gibi)
            var r = md.GetBlobReader(c.Value); if (r.ReadUInt16() != 1) return s;
            var ps = c.Constructor.Kind == HandleKind.MemberReference ? md.GetMemberReference((MemberReferenceHandle)c.Constructor).DecodeMethodSignature(Sig, null).ParameterTypes
                : md.GetMethodDefinition((MethodDefinitionHandle)c.Constructor).DecodeSignature(Sig, null).ParameterTypes;
            var l = new List<string>();
            foreach (var p in ps) {
                if (p == "string") l.Add("\"" + r.ReadSerializedString() + "\"");
                else if (p == "int") l.Add(r.ReadInt32().ToString()); else if (p == "bool") l.Add(r.ReadBoolean().ToString());
                else if (p == "float") l.Add(r.ReadSingle().ToString()); else break;
            }
            return s + (l.Count > 0 ? "(" + string.Join(",", l) + ")" : "");
        } catch { return s; }
    }

    // ---- IL ----
    record Ins(int Off, OpCode Op, string Arg, int Len);
    List<Ins> Coz(PEReader pe, MethodDefinitionHandle mh, out MethodBodyBlock? body) {
        var m = md.GetMethodDefinition(mh); var l = new List<Ins>(); body = null;
        if (m.RelativeVirtualAddress == 0) return l;
        body = pe.GetMethodBody(m.RelativeVirtualAddress);
        var il = body.GetILBytes()!; int i = 0;
        while (i < il.Length) {
            int off = i; ushort code = il[i++];
            if (code == 0xFE) code = (ushort)(0xFE00 | il[i++]);
            if (!Ops.TryGetValue(code, out var op)) { l.Add(new(off, OpCodes.Nop, "?0x" + code.ToString("x"), 1)); continue; }
            string a = "";
            switch (op.OperandType) {
                case OperandType.InlineNone: break;
                case OperandType.ShortInlineBrTarget: { int d = (sbyte)il[i]; i++; a = "IL_" + (i + d).ToString("x4"); break; }
                case OperandType.InlineBrTarget: { int d = BitConverter.ToInt32(il, i); i += 4; a = "IL_" + (i + d).ToString("x4"); break; }
                case OperandType.ShortInlineI: a = ((sbyte)il[i++]).ToString(); break;
                case OperandType.ShortInlineVar: a = il[i++].ToString(); break;
                case OperandType.InlineVar: a = BitConverter.ToUInt16(il, i).ToString(); i += 2; break;
                case OperandType.InlineI: a = BitConverter.ToInt32(il, i).ToString(); i += 4; break;
                case OperandType.InlineI8: a = BitConverter.ToInt64(il, i).ToString(); i += 8; break;
                case OperandType.ShortInlineR: a = BitConverter.ToSingle(il, i).ToString("R"); i += 4; break;
                case OperandType.InlineR: a = BitConverter.ToDouble(il, i).ToString("R"); i += 8; break;
                case OperandType.InlineString: a = "\"" + md.GetUserString(MetadataTokens.UserStringHandle(BitConverter.ToInt32(il, i) & 0xFFFFFF)).Replace("\n", "\\n") + "\""; i += 4; break;
                case OperandType.InlineSwitch: {
                    int n = BitConverter.ToInt32(il, i); i += 4; int bas = i + 4 * n; var ts = new List<string>();
                    for (int k = 0; k < n; k++) ts.Add(k + ":IL_" + (bas + BitConverter.ToInt32(il, i + 4 * k)).ToString("x4"));
                    i = bas; a = string.Join(" ", ts); break;
                }
                default: { // token
                    int tok = BitConverter.ToInt32(il, i); i += 4;
                    try { a = Uye(MetadataTokens.EntityHandle(tok)); } catch { a = "tok" + tok.ToString("x"); }
                    break;
                }
            }
            l.Add(new(off, op, a, i - off));
        }
        return l;
    }
    public void Gez(PEReader pe, MethodDefinitionHandle mh, Action<OpCode, string> f) {
        try { foreach (var x in Coz(pe, mh, out _)) if (x.Arg.Length > 0) f(x.Op, x.Arg); } catch { }
    }
    public void IlYaz(PEReader pe, MethodDefinitionHandle mh) {
        var m = md.GetMethodDefinition(mh);
        Console.WriteLine($"\n// {TipAdi(m.GetDeclaringType())}::{md.GetString(m.Name)}{Imza(m.DecodeSignature(Sig, null))}");
        var ins = Coz(pe, mh, out var body);
        if (body == null) { Console.WriteLine("  (govde yok)"); return; }
        var loc = new List<string>();
        if (!body.LocalSignature.IsNil) { var ls = md.GetStandaloneSignature(body.LocalSignature).DecodeLocalSignature(Sig, null); for (int i = 0; i < ls.Length; i++) loc.Add($"V{i}:{ls[i]}"); }
        if (loc.Count > 0) Console.WriteLine("  locals: " + string.Join(", ", loc));
        foreach (var r in body.ExceptionRegions)
            Console.WriteLine($"  .{r.Kind.ToString().ToLower()} try[{r.TryOffset:x4}..{r.TryOffset + r.TryLength:x4}) handler[{r.HandlerOffset:x4}..{r.HandlerOffset + r.HandlerLength:x4}){(r.Kind == ExceptionRegionKind.Catch ? " " + TipRef(r.CatchType) : "")}");
        foreach (var x in ins) Console.WriteLine($"  IL_{x.Off:x4}: {x.Op.Name} {x.Arg}");
    }
}
