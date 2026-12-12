(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const o of s)if(o.type==="childList")for(const c of o.addedNodes)c.tagName==="LINK"&&c.rel==="modulepreload"&&n(c)}).observe(document,{childList:!0,subtree:!0});function t(s){const o={};return s.integrity&&(o.integrity=s.integrity),s.referrerPolicy&&(o.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?o.credentials="include":s.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function n(s){if(s.ep)return;s.ep=!0;const o=t(s);fetch(s.href,o)}})();const J_="modulepreload",Q_=function(i,e){return new URL(i,e).href},Ic={},eg=function(e,t,n){let s=Promise.resolve();if(t&&t.length>0){let d=function(p){return Promise.all(p.map(g=>Promise.resolve(g).then(_=>({status:"fulfilled",value:_}),_=>({status:"rejected",reason:_}))))};const c=document.getElementsByTagName("link"),h=document.querySelector("meta[property=csp-nonce]"),f=h?.nonce||h?.getAttribute("nonce");s=d(t.map(p=>{if(p=Q_(p,n),p in Ic)return;Ic[p]=!0;const g=p.endsWith(".css"),_=g?'[rel="stylesheet"]':"";if(n)for(let E=c.length-1;E>=0;E--){const T=c[E];if(T.href===p&&(!g||T.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${p}"]${_}`))return;const x=document.createElement("link");if(x.rel=g?"stylesheet":J_,g||(x.as="script"),x.crossOrigin="",x.href=p,f&&x.setAttribute("nonce",f),document.head.appendChild(x),g)return new Promise((E,T)=>{x.addEventListener("load",E),x.addEventListener("error",()=>T(new Error(`Unable to preload CSS for ${p}`)))})}))}function o(c){const h=new Event("vite:preloadError",{cancelable:!0});if(h.payload=c,window.dispatchEvent(h),!h.defaultPrevented)throw c}return s.then(c=>{for(const h of c||[])h.status==="rejected"&&o(h.reason);return e().catch(o)})};var tg=(async function(i={}){var e,t=i,n=typeof window=="object",s=typeof WorkerGlobalScope<"u",o=typeof process=="object"&&process.versions?.node&&process.type!="renderer",c=!n&&!o&&!s;if(o){const{createRequire:r}=await eg(async()=>{const{createRequire:a}=await Promise.resolve().then(()=>pM);return{createRequire:a}},void 0,import.meta.url);var h=r(import.meta.url)}var f="./this.program",d=(r,a)=>{throw a},p=import.meta.url,g="";function _(r){return t.locateFile?t.locateFile(r,g):g+r}var x,E;if(o){if(!(typeof process=="object"&&process.versions?.node&&process.type!="renderer"))throw new Error("not compiled for this environment (did you build to HTML and try to run it not on the web, or set ENVIRONMENT to something - like node - and run it someplace else - like on the web?)");var T=process.versions.node,S=T.split(".").slice(0,3);if(S=S[0]*1e4+S[1]*100+S[2].split("-")[0]*1,S<16e4)throw new Error("This emscripten-generated code requires node v16.0.0 (detected v"+T+")");var y=h("fs");p.startsWith("file:")&&(g=h("path").dirname(h("url").fileURLToPath(p))+"/"),E=a=>{a=V(a)?new URL(a):a;var l=y.readFileSync(a);return P(Buffer.isBuffer(l)),l},x=async(a,l=!0)=>{a=V(a)?new URL(a):a;var u=y.readFileSync(a,l?void 0:"utf8");return P(l?Buffer.isBuffer(u):typeof u=="string"),u},process.argv.length>1&&(f=process.argv[1].replace(/\\/g,"/")),process.argv.slice(2),d=(a,l)=>{throw process.exitCode=a,l}}else if(c){if(typeof process=="object"&&process.versions?.node&&process.type!="renderer"||typeof window=="object"||typeof WorkerGlobalScope<"u")throw new Error("not compiled for this environment (did you build to HTML and try to run it not on the web, or set ENVIRONMENT to something - like node - and run it someplace else - like on the web?)")}else if(n||s){try{g=new URL(".",p).href}catch{}if(!(typeof window=="object"||typeof WorkerGlobalScope<"u"))throw new Error("not compiled for this environment (did you build to HTML and try to run it not on the web, or set ENVIRONMENT to something - like node - and run it someplace else - like on the web?)");s&&(E=r=>{var a=new XMLHttpRequest;return a.open("GET",r,!1),a.responseType="arraybuffer",a.send(null),new Uint8Array(a.response)}),x=async r=>{if(V(r))return new Promise((l,u)=>{var m=new XMLHttpRequest;m.open("GET",r,!0),m.responseType="arraybuffer",m.onload=()=>{if(m.status==200||m.status==0&&m.response){l(m.response);return}u(m.status)},m.onerror=u,m.send(null)});var a=await fetch(r,{credentials:"same-origin"});if(a.ok)return a.arrayBuffer();throw new Error(a.status+" : "+a.url)}}else throw new Error("environment detection error");var D=console.log.bind(console),F=console.error.bind(console);P(!c,"shell environment detected but not enabled at build time.  Add `shell` to `-sENVIRONMENT` to enable.");var I;typeof WebAssembly!="object"&&F("no native wasm support detected");var z=!1;function P(r,a){r||G("Assertion failed"+(a?": "+a:""))}var V=r=>r.startsWith("file://");function C(){var r=Fa();P((r&3)==0),r==0&&(r+=4),Me[r>>2]=34821223,Me[r+4>>2]=2310721022,Me[0]=1668509029}function L(){if(!z){var r=Fa();r==0&&(r+=4);var a=Me[r>>2],l=Me[r+4>>2];(a!=34821223||l!=2310721022)&&G(`Stack overflow! Stack cookie has been overwritten at ${Pe(r)}, expected hex dwords 0x89BACDFE and 0x2135467, but received ${Pe(l)} ${Pe(a)}`),Me[0]!=1668509029&&G("Runtime error: The application has corrupted its heap memory area (address zero)!")}}class O extends Error{}class B extends O{}class Y extends O{constructor(a){super(a),this.excPtr=a;const l=xc(a);this.name=l[0],this.message=l[1]}}(()=>{var r=new Int16Array(1),a=new Int8Array(r.buffer);if(r[0]=25459,a[0]!==115||a[1]!==99)throw"Runtime error: expected the system to be little-endian! (Run with -sSUPPORT_BIG_ENDIAN to bypass)"})();function ee(r){Object.getOwnPropertyDescriptor(t,r)||Object.defineProperty(t,r,{configurable:!0,set(){G(`Attempt to set \`Module.${r}\` after it has already been processed.  This can happen, for example, when code is injected via '--post-js' rather than '--pre-js'`)}})}function K(r){return()=>P(!1,`call to '${r}' via reference taken before Wasm module initialization`)}function ne(r){Object.getOwnPropertyDescriptor(t,r)&&G(`\`Module.${r}\` was supplied but \`${r}\` not included in INCOMING_MODULE_JS_API`)}function Z(r){return r==="FS_createPath"||r==="FS_createDataFile"||r==="FS_createPreloadedFile"||r==="FS_unlink"||r==="addRunDependency"||r==="FS_createLazyFile"||r==="FS_createDevice"||r==="removeRunDependency"}function ie(r,a){typeof globalThis<"u"&&!Object.getOwnPropertyDescriptor(globalThis,r)&&Object.defineProperty(globalThis,r,{configurable:!0,get(){a()}})}function pe(r,a){ie(r,()=>{Ie(`\`${r}\` is not longer defined by emscripten. ${a}`)})}pe("buffer","Please use HEAP8.buffer or wasmMemory.buffer"),pe("asm","Please use wasmExports instead");function ve(r){ie(r,()=>{var a=`\`${r}\` is a library symbol and not included by default; add it to your library.js __deps or to DEFAULT_LIBRARY_FUNCS_TO_INCLUDE on the command line`,l=r;l.startsWith("_")||(l="$"+r),a+=` (e.g. -sDEFAULT_LIBRARY_FUNCS_TO_INCLUDE='${l}')`,Z(r)&&(a+=". Alternatively, forcing filesystem support (-sFORCE_FILESYSTEM) can export this for you"),Ie(a)}),De(r)}function De(r){Object.getOwnPropertyDescriptor(t,r)||Object.defineProperty(t,r,{configurable:!0,get(){var a=`'${r}' was not exported. add it to EXPORTED_RUNTIME_METHODS (see the Emscripten FAQ)`;Z(r)&&(a+=". Alternatively, forcing filesystem support (-sFORCE_FILESYSTEM) can export this for you"),G(a)}})}var Ne,Le,Ke,et,ct,ce,ye,se,Me,We,je,Tt,dt,mt=!1;function Mt(){var r=Ke.buffer;et=new Int8Array(r),ce=new Int16Array(r),ct=new Uint8Array(r),ye=new Uint16Array(r),se=new Int32Array(r),Me=new Uint32Array(r),We=new Float32Array(r),je=new Float64Array(r),Tt=new BigInt64Array(r),dt=new BigUint64Array(r)}P(typeof Int32Array<"u"&&typeof Float64Array<"u"&&Int32Array.prototype.subarray!=null&&Int32Array.prototype.set!=null,"JS engine does not provide full typed array support");function tt(){if(t.preRun)for(typeof t.preRun=="function"&&(t.preRun=[t.preRun]);t.preRun.length;)Te(t.preRun.shift());ee("preRun"),Be(W)}function kt(){P(!mt),mt=!0,L(),!t.noFSInit&&!M.initialized&&M.init(),Ii.__wasm_call_ctors(),M.ignorePermissions=!1}function H(){if(L(),t.postRun)for(typeof t.postRun=="function"&&(t.postRun=[t.postRun]);t.postRun.length;)nt(t.postRun.shift());ee("postRun"),Be(Fe)}var Pt=0,ft=null,gt={},Ue=null;function U(r){Pt++,t.monitorRunDependencies?.(Pt),r?(P(!gt[r]),gt[r]=1,Ue===null&&typeof setInterval<"u"&&(Ue=setInterval(()=>{if(z){clearInterval(Ue),Ue=null;return}var a=!1;for(var l in gt)a||(a=!0,F("still waiting on run dependencies:")),F(`dependency: ${l}`);a&&F("(end of list)")},1e4))):F("warning: run dependency added without ID")}function b(r){if(Pt--,t.monitorRunDependencies?.(Pt),r?(P(gt[r]),delete gt[r]):F("warning: run dependency removed without ID"),Pt==0&&(Ue!==null&&(clearInterval(Ue),Ue=null),ft)){var a=ft;ft=null,a()}}function G(r){t.onAbort?.(r),r="Aborted("+r+")",F(r),z=!0;var a=new WebAssembly.RuntimeError(r);throw Le?.(a),a}function ae(r,a){return(...l)=>{P(mt,`native function \`${r}\` called before runtime initialization`);var u=Ii[r];return P(u,`exported native function \`${r}\` not found`),P(l.length<=a,`native function \`${r}\` called with ${l.length} args but expects ${a}`),u(...l)}}var de;function le(){return t.locateFile?_("mujoco.wasm"):new URL(""+new URL("mujoco-nHt_U63c.wasm",import.meta.url).href,import.meta.url).href}function Oe(r){if(r==de&&I)return new Uint8Array(I);if(E)return E(r);throw"both async and sync fetching of the wasm failed"}async function we(r){if(!I)try{var a=await x(r);return new Uint8Array(a)}catch{}return Oe(r)}async function Ge(r,a){try{var l=await we(r),u=await WebAssembly.instantiate(l,a);return u}catch(m){F(`failed to asynchronously prepare wasm: ${m}`),V(de)&&F(`warning: Loading from a file URI (${de}) is not supported in most browsers. See https://emscripten.org/docs/getting_started/FAQ.html#how-do-i-run-a-local-webserver-for-testing-why-does-my-program-stall-in-downloading-or-preparing`),G(m)}}async function Xe(r,a,l){if(!r&&typeof WebAssembly.instantiateStreaming=="function"&&!V(a)&&!o)try{var u=fetch(a,{credentials:"same-origin"}),m=await WebAssembly.instantiateStreaming(u,l);return m}catch(v){F(`wasm streaming compile failed: ${v}`),F("falling back to ArrayBuffer instantiation")}return Ge(a,l)}function xe(){return{env:Dc,wasi_snapshot_preview1:Dc}}async function Ee(){function r(w,A){return Ii=w.exports,Ke=Ii.memory,P(Ke,"memory not found in wasm exports"),Mt(),ms=Ii.__indirect_function_table,P(ms,"table not found in wasm exports"),Kf(Ii),b("wasm-instantiate"),Ii}U("wasm-instantiate");var a=t;function l(w){return P(t===a,"the Module object should not be replaced during async compilation - perhaps the order of HTML elements is wrong?"),a=null,r(w.instance)}var u=xe();if(t.instantiateWasm)return new Promise((w,A)=>{try{t.instantiateWasm(u,(N,j)=>{w(r(N,j))})}catch(N){F(`Module.instantiateWasm callback failed with error: ${N}`),A(N)}});de??=le();var m=await Xe(I,de,u),v=l(m);return v}class ke{name="ExitStatus";constructor(a){this.message=`Program terminated with exit(${a})`,this.status=a}}var Be=r=>{for(;r.length>0;)r.shift()(t)},Fe=[],nt=r=>Fe.push(r),W=[],Te=r=>W.push(r),Se=!0,Pe=r=>(P(typeof r=="number"),r>>>=0,"0x"+r.toString(16).padStart(8,"0")),$=r=>wc(r),k=()=>Ac(),Ie=r=>{Ie.shown||={},Ie.shown[r]||(Ie.shown[r]=1,o&&(r="warning: "+r),F(r))},Ye=typeof TextDecoder<"u"?new TextDecoder:void 0,vt=(r,a=0,l=NaN)=>{for(var u=a+l,m=a;r[m]&&!(m>=u);)++m;if(m-a>16&&r.buffer&&Ye)return Ye.decode(r.subarray(a,m));for(var v="";a<m;){var w=r[a++];if(!(w&128)){v+=String.fromCharCode(w);continue}var A=r[a++]&63;if((w&224)==192){v+=String.fromCharCode((w&31)<<6|A);continue}var N=r[a++]&63;if((w&240)==224?w=(w&15)<<12|A<<6|N:((w&248)!=240&&Ie("Invalid UTF-8 leading byte "+Pe(w)+" encountered when deserializing a UTF-8 string in wasm memory to a JS string!"),w=(w&7)<<18|A<<12|N<<6|r[a++]&63),w<65536)v+=String.fromCharCode(w);else{var j=w-65536;v+=String.fromCharCode(55296|j>>10,56320|j&1023)}}return v},ot=(r,a)=>(P(typeof r=="number",`UTF8ToString expects a number (got ${typeof r})`),r?vt(ct,r,a):""),An=(r,a,l,u)=>G(`Assertion failed: ${ot(r)}, at: `+[a?ot(a):"unknown filename",l,u?ot(u):"unknown function"]),Gt=[],Ri=0,Tr=r=>{var a=new Sn(r);return a.get_caught()||(a.set_caught(!0),Ri--),a.set_rethrown(!1),Gt.push(a),Ss(r),Pc(r)},xa=()=>{if(!Gt.length)return 0;var r=Gt[Gt.length-1];return Ss(r.excPtr),r.excPtr},yn=0,ns=()=>{me(0,0),P(Gt.length>0);var r=Gt.pop();Ia(r.excPtr),yn=0};class Sn{constructor(a){this.excPtr=a,this.ptr=a-24}set_type(a){Me[this.ptr+4>>2]=a}get_type(){return Me[this.ptr+4>>2]}set_destructor(a){Me[this.ptr+8>>2]=a}get_destructor(){return Me[this.ptr+8>>2]}set_caught(a){a=a?1:0,et[this.ptr+12]=a}get_caught(){return et[this.ptr+12]!=0}set_rethrown(a){a=a?1:0,et[this.ptr+13]=a}get_rethrown(){return et[this.ptr+13]!=0}init(a,l){this.set_adjusted_ptr(0),this.set_type(a),this.set_destructor(l)}set_adjusted_ptr(a){Me[this.ptr+16>>2]=a}get_adjusted_ptr(){return Me[this.ptr+16>>2]}}var fi=r=>Mc(r),Ar=r=>{var a=yn?.excPtr;if(!a)return fi(0),0;var l=new Sn(a);l.set_adjusted_ptr(a);var u=l.get_type();if(!u)return fi(0),a;for(var m of r){if(m===0||m===u)break;var v=l.ptr+16;if(Rc(m,u,v))return fi(m),a}return fi(u),a},is=()=>Ar([]),Ji=r=>Ar([r]),Cr=()=>{var r=Gt.pop();r||G("no exception to throw");var a=r.excPtr;throw r.get_rethrown()||(Gt.push(r),r.set_rethrown(!0),r.set_caught(!1),Ri++),yn=new Y(a),yn},Qi=r=>{if(r){var a=new Sn(r);Gt.push(a),a.set_rethrown(!0),Cr()}},rs=(r,a,l)=>{var u=new Sn(r);throw u.init(a,l),yn=new Y(r),Ri++,yn},ss=()=>Ri,ya=r=>{throw yn||(yn=new Y(r)),yn},bt={isAbs:r=>r.charAt(0)==="/",splitPath:r=>{var a=/^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/;return a.exec(r).slice(1)},normalizeArray:(r,a)=>{for(var l=0,u=r.length-1;u>=0;u--){var m=r[u];m==="."?r.splice(u,1):m===".."?(r.splice(u,1),l++):l&&(r.splice(u,1),l--)}if(a)for(;l;l--)r.unshift("..");return r},normalize:r=>{var a=bt.isAbs(r),l=r.slice(-1)==="/";return r=bt.normalizeArray(r.split("/").filter(u=>!!u),!a).join("/"),!r&&!a&&(r="."),r&&l&&(r+="/"),(a?"/":"")+r},dirname:r=>{var a=bt.splitPath(r),l=a[0],u=a[1];return!l&&!u?".":(u&&(u=u.slice(0,-1)),l+u)},basename:r=>r&&r.match(/([^\/]+|\/)\/*$/)[1],join:(...r)=>bt.normalize(r.join("/")),join2:(r,a)=>bt.normalize(r+"/"+a)},Sa=()=>{if(o){var r=h("crypto");return a=>r.randomFillSync(a)}return a=>crypto.getRandomValues(a)},as=r=>{(as=Sa())(r)},pi={resolve:(...r)=>{for(var a="",l=!1,u=r.length-1;u>=-1&&!l;u--){var m=u>=0?r[u]:M.cwd();if(typeof m!="string")throw new TypeError("Arguments to path.resolve must be strings");if(!m)return"";a=m+"/"+a,l=bt.isAbs(m)}return a=bt.normalizeArray(a.split("/").filter(v=>!!v),!l).join("/"),(l?"/":"")+a||"."},relative:(r,a)=>{r=pi.resolve(r).slice(1),a=pi.resolve(a).slice(1);function l(j){for(var Q=0;Q<j.length&&j[Q]==="";Q++);for(var oe=j.length-1;oe>=0&&j[oe]==="";oe--);return Q>oe?[]:j.slice(Q,oe-Q+1)}for(var u=l(r.split("/")),m=l(a.split("/")),v=Math.min(u.length,m.length),w=v,A=0;A<v;A++)if(u[A]!==m[A]){w=A;break}for(var N=[],A=w;A<u.length;A++)N.push("..");return N=N.concat(m.slice(w)),N.join("/")}},Rr=[],R=r=>{for(var a=0,l=0;l<r.length;++l){var u=r.charCodeAt(l);u<=127?a++:u<=2047?a+=2:u>=55296&&u<=57343?(a+=4,++l):a+=3}return a},q=(r,a,l,u)=>{if(P(typeof r=="string",`stringToUTF8Array expects a string (got ${typeof r})`),!(u>0))return 0;for(var m=l,v=l+u-1,w=0;w<r.length;++w){var A=r.codePointAt(w);if(A<=127){if(l>=v)break;a[l++]=A}else if(A<=2047){if(l+1>=v)break;a[l++]=192|A>>6,a[l++]=128|A&63}else if(A<=65535){if(l+2>=v)break;a[l++]=224|A>>12,a[l++]=128|A>>6&63,a[l++]=128|A&63}else{if(l+3>=v)break;A>1114111&&Ie("Invalid Unicode code point "+Pe(A)+" encountered when serializing a JS string to a UTF-8 string in wasm memory! (Valid unicode code points should be in range 0-0x10FFFF)."),a[l++]=240|A>>18,a[l++]=128|A>>12&63,a[l++]=128|A>>6&63,a[l++]=128|A&63,w++}}return a[l]=0,l-m},re=(r,a,l)=>{var u=R(r)+1,m=new Array(u),v=q(r,m,0,m.length);return m.length=v,m},te=()=>{if(!Rr.length){var r=null;if(o){var a=256,l=Buffer.alloc(a),u=0,m=process.stdin.fd;try{u=y.readSync(m,l,0,a)}catch(v){if(v.toString().includes("EOF"))u=0;else throw v}u>0&&(r=l.slice(0,u).toString("utf-8"))}else typeof window<"u"&&typeof window.prompt=="function"&&(r=window.prompt("Input: "),r!==null&&(r+=`
`));if(!r)return null;Rr=re(r)}return Rr.shift()},J={ttys:[],init(){},shutdown(){},register(r,a){J.ttys[r]={input:[],output:[],ops:a},M.registerDevice(r,J.stream_ops)},stream_ops:{open(r){var a=J.ttys[r.node.rdev];if(!a)throw new M.ErrnoError(43);r.tty=a,r.seekable=!1},close(r){r.tty.ops.fsync(r.tty)},fsync(r){r.tty.ops.fsync(r.tty)},read(r,a,l,u,m){if(!r.tty||!r.tty.ops.get_char)throw new M.ErrnoError(60);for(var v=0,w=0;w<u;w++){var A;try{A=r.tty.ops.get_char(r.tty)}catch{throw new M.ErrnoError(29)}if(A===void 0&&v===0)throw new M.ErrnoError(6);if(A==null)break;v++,a[l+w]=A}return v&&(r.node.atime=Date.now()),v},write(r,a,l,u,m){if(!r.tty||!r.tty.ops.put_char)throw new M.ErrnoError(60);try{for(var v=0;v<u;v++)r.tty.ops.put_char(r.tty,a[l+v])}catch{throw new M.ErrnoError(29)}return u&&(r.node.mtime=r.node.ctime=Date.now()),v}},default_tty_ops:{get_char(r){return te()},put_char(r,a){a===null||a===10?(D(vt(r.output)),r.output=[]):a!=0&&r.output.push(a)},fsync(r){r.output?.length>0&&(D(vt(r.output)),r.output=[])},ioctl_tcgets(r){return{c_iflag:25856,c_oflag:5,c_cflag:191,c_lflag:35387,c_cc:[3,28,127,21,4,0,1,0,17,19,26,0,18,15,23,22,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}},ioctl_tcsets(r,a,l){return 0},ioctl_tiocgwinsz(r){return[24,80]}},default_tty1_ops:{put_char(r,a){a===null||a===10?(F(vt(r.output)),r.output=[]):a!=0&&r.output.push(a)},fsync(r){r.output?.length>0&&(F(vt(r.output)),r.output=[])}}},Ae=r=>{G("internal error: mmapAlloc called but `emscripten_builtin_memalign` native symbol not exported")},fe={ops_table:null,mount(r){return fe.createNode(null,"/",16895,0)},createNode(r,a,l,u){if(M.isBlkdev(l)||M.isFIFO(l))throw new M.ErrnoError(63);fe.ops_table||={dir:{node:{getattr:fe.node_ops.getattr,setattr:fe.node_ops.setattr,lookup:fe.node_ops.lookup,mknod:fe.node_ops.mknod,rename:fe.node_ops.rename,unlink:fe.node_ops.unlink,rmdir:fe.node_ops.rmdir,readdir:fe.node_ops.readdir,symlink:fe.node_ops.symlink},stream:{llseek:fe.stream_ops.llseek}},file:{node:{getattr:fe.node_ops.getattr,setattr:fe.node_ops.setattr},stream:{llseek:fe.stream_ops.llseek,read:fe.stream_ops.read,write:fe.stream_ops.write,mmap:fe.stream_ops.mmap,msync:fe.stream_ops.msync}},link:{node:{getattr:fe.node_ops.getattr,setattr:fe.node_ops.setattr,readlink:fe.node_ops.readlink},stream:{}},chrdev:{node:{getattr:fe.node_ops.getattr,setattr:fe.node_ops.setattr},stream:M.chrdev_stream_ops}};var m=M.createNode(r,a,l,u);return M.isDir(m.mode)?(m.node_ops=fe.ops_table.dir.node,m.stream_ops=fe.ops_table.dir.stream,m.contents={}):M.isFile(m.mode)?(m.node_ops=fe.ops_table.file.node,m.stream_ops=fe.ops_table.file.stream,m.usedBytes=0,m.contents=null):M.isLink(m.mode)?(m.node_ops=fe.ops_table.link.node,m.stream_ops=fe.ops_table.link.stream):M.isChrdev(m.mode)&&(m.node_ops=fe.ops_table.chrdev.node,m.stream_ops=fe.ops_table.chrdev.stream),m.atime=m.mtime=m.ctime=Date.now(),r&&(r.contents[a]=m,r.atime=r.mtime=r.ctime=m.atime),m},getFileDataAsTypedArray(r){return r.contents?r.contents.subarray?r.contents.subarray(0,r.usedBytes):new Uint8Array(r.contents):new Uint8Array(0)},expandFileStorage(r,a){var l=r.contents?r.contents.length:0;if(!(l>=a)){var u=1024*1024;a=Math.max(a,l*(l<u?2:1.125)>>>0),l!=0&&(a=Math.max(a,256));var m=r.contents;r.contents=new Uint8Array(a),r.usedBytes>0&&r.contents.set(m.subarray(0,r.usedBytes),0)}},resizeFileStorage(r,a){if(r.usedBytes!=a)if(a==0)r.contents=null,r.usedBytes=0;else{var l=r.contents;r.contents=new Uint8Array(a),l&&r.contents.set(l.subarray(0,Math.min(a,r.usedBytes))),r.usedBytes=a}},node_ops:{getattr(r){var a={};return a.dev=M.isChrdev(r.mode)?r.id:1,a.ino=r.id,a.mode=r.mode,a.nlink=1,a.uid=0,a.gid=0,a.rdev=r.rdev,M.isDir(r.mode)?a.size=4096:M.isFile(r.mode)?a.size=r.usedBytes:M.isLink(r.mode)?a.size=r.link.length:a.size=0,a.atime=new Date(r.atime),a.mtime=new Date(r.mtime),a.ctime=new Date(r.ctime),a.blksize=4096,a.blocks=Math.ceil(a.size/a.blksize),a},setattr(r,a){for(const l of["mode","atime","mtime","ctime"])a[l]!=null&&(r[l]=a[l]);a.size!==void 0&&fe.resizeFileStorage(r,a.size)},lookup(r,a){throw new M.ErrnoError(44)},mknod(r,a,l,u){return fe.createNode(r,a,l,u)},rename(r,a,l){var u;try{u=M.lookupNode(a,l)}catch{}if(u){if(M.isDir(r.mode))for(var m in u.contents)throw new M.ErrnoError(55);M.hashRemoveNode(u)}delete r.parent.contents[r.name],a.contents[l]=r,r.name=l,a.ctime=a.mtime=r.parent.ctime=r.parent.mtime=Date.now()},unlink(r,a){delete r.contents[a],r.ctime=r.mtime=Date.now()},rmdir(r,a){var l=M.lookupNode(r,a);for(var u in l.contents)throw new M.ErrnoError(55);delete r.contents[a],r.ctime=r.mtime=Date.now()},readdir(r){return[".","..",...Object.keys(r.contents)]},symlink(r,a,l){var u=fe.createNode(r,a,41471,0);return u.link=l,u},readlink(r){if(!M.isLink(r.mode))throw new M.ErrnoError(28);return r.link}},stream_ops:{read(r,a,l,u,m){var v=r.node.contents;if(m>=r.node.usedBytes)return 0;var w=Math.min(r.node.usedBytes-m,u);if(P(w>=0),w>8&&v.subarray)a.set(v.subarray(m,m+w),l);else for(var A=0;A<w;A++)a[l+A]=v[m+A];return w},write(r,a,l,u,m,v){if(P(!(a instanceof ArrayBuffer)),a.buffer===et.buffer&&(v=!1),!u)return 0;var w=r.node;if(w.mtime=w.ctime=Date.now(),a.subarray&&(!w.contents||w.contents.subarray)){if(v)return P(m===0,"canOwn must imply no weird position inside the file"),w.contents=a.subarray(l,l+u),w.usedBytes=u,u;if(w.usedBytes===0&&m===0)return w.contents=a.slice(l,l+u),w.usedBytes=u,u;if(m+u<=w.usedBytes)return w.contents.set(a.subarray(l,l+u),m),u}if(fe.expandFileStorage(w,m+u),w.contents.subarray&&a.subarray)w.contents.set(a.subarray(l,l+u),m);else for(var A=0;A<u;A++)w.contents[m+A]=a[l+A];return w.usedBytes=Math.max(w.usedBytes,m+u),u},llseek(r,a,l){var u=a;if(l===1?u+=r.position:l===2&&M.isFile(r.node.mode)&&(u+=r.node.usedBytes),u<0)throw new M.ErrnoError(28);return u},mmap(r,a,l,u,m){if(!M.isFile(r.node.mode))throw new M.ErrnoError(43);var v,w,A=r.node.contents;if(!(m&2)&&A&&A.buffer===et.buffer)w=!1,v=A.byteOffset;else{if(w=!0,v=Ae(),!v)throw new M.ErrnoError(48);A&&((l>0||l+a<A.length)&&(A.subarray?A=A.subarray(l,l+a):A=Array.prototype.slice.call(A,l,l+a)),et.set(A,v))}return{ptr:v,allocated:w}},msync(r,a,l,u,m){return fe.stream_ops.write(r,a,0,u,l,!1),0}}},Ce=async r=>{var a=await x(r);return P(a,`Loading data file "${r}" failed (no arrayBuffer).`),new Uint8Array(a)},ze=(...r)=>M.createDataFile(...r),Ve=r=>{for(var a=r;;){if(!gt[r])return r;r=a+Math.random()}},Ze=[],it=(r,a,l,u)=>{typeof Browser<"u"&&Browser.init();var m=!1;return Ze.forEach(v=>{m||v.canHandle(a)&&(v.handle(r,a,l,u),m=!0)}),m},He=(r,a,l,u,m,v,w,A,N,j)=>{var Q=a?pi.resolve(bt.join2(r,a)):r,oe=Ve(`cp ${Q}`);function he(ue){function _e($e){j?.(),A||ze(r,a,$e,u,m,N),v?.(),b(oe)}it(ue,Q,_e,()=>{w?.(),b(oe)})||_e(ue)}U(oe),typeof l=="string"?Ce(l).then(he,w):he(l)},wt=r=>{var a={r:0,"r+":2,w:577,"w+":578,a:1089,"a+":1090},l=a[r];if(typeof l>"u")throw new Error(`Unknown file open mode: ${r}`);return l},Ut=(r,a)=>{var l=0;return r&&(l|=365),a&&(l|=146),l},Nt=r=>ot(Ec(r)),Et={EPERM:63,ENOENT:44,ESRCH:71,EINTR:27,EIO:29,ENXIO:60,E2BIG:1,ENOEXEC:45,EBADF:8,ECHILD:12,EAGAIN:6,EWOULDBLOCK:6,ENOMEM:48,EACCES:2,EFAULT:21,ENOTBLK:105,EBUSY:10,EEXIST:20,EXDEV:75,ENODEV:43,ENOTDIR:54,EISDIR:31,EINVAL:28,ENFILE:41,EMFILE:33,ENOTTY:59,ETXTBSY:74,EFBIG:22,ENOSPC:51,ESPIPE:70,EROFS:69,EMLINK:34,EPIPE:64,EDOM:18,ERANGE:68,ENOMSG:49,EIDRM:24,ECHRNG:106,EL2NSYNC:156,EL3HLT:107,EL3RST:108,ELNRNG:109,EUNATCH:110,ENOCSI:111,EL2HLT:112,EDEADLK:16,ENOLCK:46,EBADE:113,EBADR:114,EXFULL:115,ENOANO:104,EBADRQC:103,EBADSLT:102,EDEADLOCK:16,EBFONT:101,ENOSTR:100,ENODATA:116,ETIME:117,ENOSR:118,ENONET:119,ENOPKG:120,EREMOTE:121,ENOLINK:47,EADV:122,ESRMNT:123,ECOMM:124,EPROTO:65,EMULTIHOP:36,EDOTDOT:125,EBADMSG:9,ENOTUNIQ:126,EBADFD:127,EREMCHG:128,ELIBACC:129,ELIBBAD:130,ELIBSCN:131,ELIBMAX:132,ELIBEXEC:133,ENOSYS:52,ENOTEMPTY:55,ENAMETOOLONG:37,ELOOP:32,EOPNOTSUPP:138,EPFNOSUPPORT:139,ECONNRESET:15,ENOBUFS:42,EAFNOSUPPORT:5,EPROTOTYPE:67,ENOTSOCK:57,ENOPROTOOPT:50,ESHUTDOWN:140,ECONNREFUSED:14,EADDRINUSE:3,ECONNABORTED:13,ENETUNREACH:40,ENETDOWN:38,ETIMEDOUT:73,EHOSTDOWN:142,EHOSTUNREACH:23,EINPROGRESS:26,EALREADY:7,EDESTADDRREQ:17,EMSGSIZE:35,EPROTONOSUPPORT:66,ESOCKTNOSUPPORT:137,EADDRNOTAVAIL:4,ENETRESET:39,EISCONN:30,ENOTCONN:53,ETOOMANYREFS:141,EUSERS:136,EDQUOT:19,ESTALE:72,ENOTSUP:138,ENOMEDIUM:148,EILSEQ:25,EOVERFLOW:61,ECANCELED:11,ENOTRECOVERABLE:56,EOWNERDEAD:62,ESTRPIPE:135},M={root:null,mounts:[],devices:{},streams:[],nextInode:1,nameTable:null,currentPath:"/",initialized:!1,ignorePermissions:!0,filesystems:null,syncFSRequests:0,readFiles:{},ErrnoError:class extends Error{name="ErrnoError";constructor(r){super(mt?Nt(r):""),this.errno=r;for(var a in Et)if(Et[a]===r){this.code=a;break}}},FSStream:class{shared={};get object(){return this.node}set object(r){this.node=r}get isRead(){return(this.flags&2097155)!==1}get isWrite(){return(this.flags&2097155)!==0}get isAppend(){return this.flags&1024}get flags(){return this.shared.flags}set flags(r){this.shared.flags=r}get position(){return this.shared.position}set position(r){this.shared.position=r}},FSNode:class{node_ops={};stream_ops={};readMode=365;writeMode=146;mounted=null;constructor(r,a,l,u){r||(r=this),this.parent=r,this.mount=r.mount,this.id=M.nextInode++,this.name=a,this.mode=l,this.rdev=u,this.atime=this.mtime=this.ctime=Date.now()}get read(){return(this.mode&this.readMode)===this.readMode}set read(r){r?this.mode|=this.readMode:this.mode&=~this.readMode}get write(){return(this.mode&this.writeMode)===this.writeMode}set write(r){r?this.mode|=this.writeMode:this.mode&=~this.writeMode}get isFolder(){return M.isDir(this.mode)}get isDevice(){return M.isChrdev(this.mode)}},lookupPath(r,a={}){if(!r)throw new M.ErrnoError(44);a.follow_mount??=!0,bt.isAbs(r)||(r=M.cwd()+"/"+r);e:for(var l=0;l<40;l++){for(var u=r.split("/").filter(j=>!!j),m=M.root,v="/",w=0;w<u.length;w++){var A=w===u.length-1;if(A&&a.parent)break;if(u[w]!=="."){if(u[w]===".."){if(v=bt.dirname(v),M.isRoot(m)){r=v+"/"+u.slice(w+1).join("/");continue e}else m=m.parent;continue}v=bt.join2(v,u[w]);try{m=M.lookupNode(m,u[w])}catch(j){if(j?.errno===44&&A&&a.noent_okay)return{path:v};throw j}if(M.isMountpoint(m)&&(!A||a.follow_mount)&&(m=m.mounted.root),M.isLink(m.mode)&&(!A||a.follow)){if(!m.node_ops.readlink)throw new M.ErrnoError(52);var N=m.node_ops.readlink(m);bt.isAbs(N)||(N=bt.dirname(v)+"/"+N),r=N+"/"+u.slice(w+1).join("/");continue e}}}return{path:v,node:m}}throw new M.ErrnoError(32)},getPath(r){for(var a;;){if(M.isRoot(r)){var l=r.mount.mountpoint;return a?l[l.length-1]!=="/"?`${l}/${a}`:l+a:l}a=a?`${r.name}/${a}`:r.name,r=r.parent}},hashName(r,a){for(var l=0,u=0;u<a.length;u++)l=(l<<5)-l+a.charCodeAt(u)|0;return(r+l>>>0)%M.nameTable.length},hashAddNode(r){var a=M.hashName(r.parent.id,r.name);r.name_next=M.nameTable[a],M.nameTable[a]=r},hashRemoveNode(r){var a=M.hashName(r.parent.id,r.name);if(M.nameTable[a]===r)M.nameTable[a]=r.name_next;else for(var l=M.nameTable[a];l;){if(l.name_next===r){l.name_next=r.name_next;break}l=l.name_next}},lookupNode(r,a){var l=M.mayLookup(r);if(l)throw new M.ErrnoError(l);for(var u=M.hashName(r.id,a),m=M.nameTable[u];m;m=m.name_next){var v=m.name;if(m.parent.id===r.id&&v===a)return m}return M.lookup(r,a)},createNode(r,a,l,u){P(typeof r=="object");var m=new M.FSNode(r,a,l,u);return M.hashAddNode(m),m},destroyNode(r){M.hashRemoveNode(r)},isRoot(r){return r===r.parent},isMountpoint(r){return!!r.mounted},isFile(r){return(r&61440)===32768},isDir(r){return(r&61440)===16384},isLink(r){return(r&61440)===40960},isChrdev(r){return(r&61440)===8192},isBlkdev(r){return(r&61440)===24576},isFIFO(r){return(r&61440)===4096},isSocket(r){return(r&49152)===49152},flagsToPermissionString(r){var a=["r","w","rw"][r&3];return r&512&&(a+="w"),a},nodePermissions(r,a){return M.ignorePermissions?0:a.includes("r")&&!(r.mode&292)||a.includes("w")&&!(r.mode&146)||a.includes("x")&&!(r.mode&73)?2:0},mayLookup(r){if(!M.isDir(r.mode))return 54;var a=M.nodePermissions(r,"x");return a||(r.node_ops.lookup?0:2)},mayCreate(r,a){if(!M.isDir(r.mode))return 54;try{var l=M.lookupNode(r,a);return 20}catch{}return M.nodePermissions(r,"wx")},mayDelete(r,a,l){var u;try{u=M.lookupNode(r,a)}catch(v){return v.errno}var m=M.nodePermissions(r,"wx");if(m)return m;if(l){if(!M.isDir(u.mode))return 54;if(M.isRoot(u)||M.getPath(u)===M.cwd())return 10}else if(M.isDir(u.mode))return 31;return 0},mayOpen(r,a){return r?M.isLink(r.mode)?32:M.isDir(r.mode)&&(M.flagsToPermissionString(a)!=="r"||a&576)?31:M.nodePermissions(r,M.flagsToPermissionString(a)):44},checkOpExists(r,a){if(!r)throw new M.ErrnoError(a);return r},MAX_OPEN_FDS:4096,nextfd(){for(var r=0;r<=M.MAX_OPEN_FDS;r++)if(!M.streams[r])return r;throw new M.ErrnoError(33)},getStreamChecked(r){var a=M.getStream(r);if(!a)throw new M.ErrnoError(8);return a},getStream:r=>M.streams[r],createStream(r,a=-1){return P(a>=-1),r=Object.assign(new M.FSStream,r),a==-1&&(a=M.nextfd()),r.fd=a,M.streams[a]=r,r},closeStream(r){M.streams[r]=null},dupStream(r,a=-1){var l=M.createStream(r,a);return l.stream_ops?.dup?.(l),l},doSetAttr(r,a,l){var u=r?.stream_ops.setattr,m=u?r:a;u??=a.node_ops.setattr,M.checkOpExists(u,63),u(m,l)},chrdev_stream_ops:{open(r){var a=M.getDevice(r.node.rdev);r.stream_ops=a.stream_ops,r.stream_ops.open?.(r)},llseek(){throw new M.ErrnoError(70)}},major:r=>r>>8,minor:r=>r&255,makedev:(r,a)=>r<<8|a,registerDevice(r,a){M.devices[r]={stream_ops:a}},getDevice:r=>M.devices[r],getMounts(r){for(var a=[],l=[r];l.length;){var u=l.pop();a.push(u),l.push(...u.mounts)}return a},syncfs(r,a){typeof r=="function"&&(a=r,r=!1),M.syncFSRequests++,M.syncFSRequests>1&&F(`warning: ${M.syncFSRequests} FS.syncfs operations in flight at once, probably just doing extra work`);var l=M.getMounts(M.root.mount),u=0;function m(w){return P(M.syncFSRequests>0),M.syncFSRequests--,a(w)}function v(w){if(w)return v.errored?void 0:(v.errored=!0,m(w));++u>=l.length&&m(null)}l.forEach(w=>{if(!w.type.syncfs)return v(null);w.type.syncfs(w,r,v)})},mount(r,a,l){if(typeof r=="string")throw r;var u=l==="/",m=!l,v;if(u&&M.root)throw new M.ErrnoError(10);if(!u&&!m){var w=M.lookupPath(l,{follow_mount:!1});if(l=w.path,v=w.node,M.isMountpoint(v))throw new M.ErrnoError(10);if(!M.isDir(v.mode))throw new M.ErrnoError(54)}var A={type:r,opts:a,mountpoint:l,mounts:[]},N=r.mount(A);return N.mount=A,A.root=N,u?M.root=N:v&&(v.mounted=A,v.mount&&v.mount.mounts.push(A)),N},unmount(r){var a=M.lookupPath(r,{follow_mount:!1});if(!M.isMountpoint(a.node))throw new M.ErrnoError(28);var l=a.node,u=l.mounted,m=M.getMounts(u);Object.keys(M.nameTable).forEach(w=>{for(var A=M.nameTable[w];A;){var N=A.name_next;m.includes(A.mount)&&M.destroyNode(A),A=N}}),l.mounted=null;var v=l.mount.mounts.indexOf(u);P(v!==-1),l.mount.mounts.splice(v,1)},lookup(r,a){return r.node_ops.lookup(r,a)},mknod(r,a,l){var u=M.lookupPath(r,{parent:!0}),m=u.node,v=bt.basename(r);if(!v)throw new M.ErrnoError(28);if(v==="."||v==="..")throw new M.ErrnoError(20);var w=M.mayCreate(m,v);if(w)throw new M.ErrnoError(w);if(!m.node_ops.mknod)throw new M.ErrnoError(63);return m.node_ops.mknod(m,v,a,l)},statfs(r){return M.statfsNode(M.lookupPath(r,{follow:!0}).node)},statfsStream(r){return M.statfsNode(r.node)},statfsNode(r){var a={bsize:4096,frsize:4096,blocks:1e6,bfree:5e5,bavail:5e5,files:M.nextInode,ffree:M.nextInode-1,fsid:42,flags:2,namelen:255};return r.node_ops.statfs&&Object.assign(a,r.node_ops.statfs(r.mount.opts.root)),a},create(r,a=438){return a&=4095,a|=32768,M.mknod(r,a,0)},mkdir(r,a=511){return a&=1023,a|=16384,M.mknod(r,a,0)},mkdirTree(r,a){var l=r.split("/"),u="";for(var m of l)if(m){(u||bt.isAbs(r))&&(u+="/"),u+=m;try{M.mkdir(u,a)}catch(v){if(v.errno!=20)throw v}}},mkdev(r,a,l){return typeof l>"u"&&(l=a,a=438),a|=8192,M.mknod(r,a,l)},symlink(r,a){if(!pi.resolve(r))throw new M.ErrnoError(44);var l=M.lookupPath(a,{parent:!0}),u=l.node;if(!u)throw new M.ErrnoError(44);var m=bt.basename(a),v=M.mayCreate(u,m);if(v)throw new M.ErrnoError(v);if(!u.node_ops.symlink)throw new M.ErrnoError(63);return u.node_ops.symlink(u,m,r)},rename(r,a){var l=bt.dirname(r),u=bt.dirname(a),m=bt.basename(r),v=bt.basename(a),w,A,N;if(w=M.lookupPath(r,{parent:!0}),A=w.node,w=M.lookupPath(a,{parent:!0}),N=w.node,!A||!N)throw new M.ErrnoError(44);if(A.mount!==N.mount)throw new M.ErrnoError(75);var j=M.lookupNode(A,m),Q=pi.relative(r,u);if(Q.charAt(0)!==".")throw new M.ErrnoError(28);if(Q=pi.relative(a,l),Q.charAt(0)!==".")throw new M.ErrnoError(55);var oe;try{oe=M.lookupNode(N,v)}catch{}if(j!==oe){var he=M.isDir(j.mode),ue=M.mayDelete(A,m,he);if(ue)throw new M.ErrnoError(ue);if(ue=oe?M.mayDelete(N,v,he):M.mayCreate(N,v),ue)throw new M.ErrnoError(ue);if(!A.node_ops.rename)throw new M.ErrnoError(63);if(M.isMountpoint(j)||oe&&M.isMountpoint(oe))throw new M.ErrnoError(10);if(N!==A&&(ue=M.nodePermissions(A,"w"),ue))throw new M.ErrnoError(ue);M.hashRemoveNode(j);try{A.node_ops.rename(j,N,v),j.parent=N}catch(_e){throw _e}finally{M.hashAddNode(j)}}},rmdir(r){var a=M.lookupPath(r,{parent:!0}),l=a.node,u=bt.basename(r),m=M.lookupNode(l,u),v=M.mayDelete(l,u,!0);if(v)throw new M.ErrnoError(v);if(!l.node_ops.rmdir)throw new M.ErrnoError(63);if(M.isMountpoint(m))throw new M.ErrnoError(10);l.node_ops.rmdir(l,u),M.destroyNode(m)},readdir(r){var a=M.lookupPath(r,{follow:!0}),l=a.node,u=M.checkOpExists(l.node_ops.readdir,54);return u(l)},unlink(r){var a=M.lookupPath(r,{parent:!0}),l=a.node;if(!l)throw new M.ErrnoError(44);var u=bt.basename(r),m=M.lookupNode(l,u),v=M.mayDelete(l,u,!1);if(v)throw new M.ErrnoError(v);if(!l.node_ops.unlink)throw new M.ErrnoError(63);if(M.isMountpoint(m))throw new M.ErrnoError(10);l.node_ops.unlink(l,u),M.destroyNode(m)},readlink(r){var a=M.lookupPath(r),l=a.node;if(!l)throw new M.ErrnoError(44);if(!l.node_ops.readlink)throw new M.ErrnoError(28);return l.node_ops.readlink(l)},stat(r,a){var l=M.lookupPath(r,{follow:!a}),u=l.node,m=M.checkOpExists(u.node_ops.getattr,63);return m(u)},fstat(r){var a=M.getStreamChecked(r),l=a.node,u=a.stream_ops.getattr,m=u?a:l;return u??=l.node_ops.getattr,M.checkOpExists(u,63),u(m)},lstat(r){return M.stat(r,!0)},doChmod(r,a,l,u){M.doSetAttr(r,a,{mode:l&4095|a.mode&-4096,ctime:Date.now(),dontFollow:u})},chmod(r,a,l){var u;if(typeof r=="string"){var m=M.lookupPath(r,{follow:!l});u=m.node}else u=r;M.doChmod(null,u,a,l)},lchmod(r,a){M.chmod(r,a,!0)},fchmod(r,a){var l=M.getStreamChecked(r);M.doChmod(l,l.node,a,!1)},doChown(r,a,l){M.doSetAttr(r,a,{timestamp:Date.now(),dontFollow:l})},chown(r,a,l,u){var m;if(typeof r=="string"){var v=M.lookupPath(r,{follow:!u});m=v.node}else m=r;M.doChown(null,m,u)},lchown(r,a,l){M.chown(r,a,l,!0)},fchown(r,a,l){var u=M.getStreamChecked(r);M.doChown(u,u.node,!1)},doTruncate(r,a,l){if(M.isDir(a.mode))throw new M.ErrnoError(31);if(!M.isFile(a.mode))throw new M.ErrnoError(28);var u=M.nodePermissions(a,"w");if(u)throw new M.ErrnoError(u);M.doSetAttr(r,a,{size:l,timestamp:Date.now()})},truncate(r,a){if(a<0)throw new M.ErrnoError(28);var l;if(typeof r=="string"){var u=M.lookupPath(r,{follow:!0});l=u.node}else l=r;M.doTruncate(null,l,a)},ftruncate(r,a){var l=M.getStreamChecked(r);if(a<0||(l.flags&2097155)===0)throw new M.ErrnoError(28);M.doTruncate(l,l.node,a)},utime(r,a,l){var u=M.lookupPath(r,{follow:!0}),m=u.node,v=M.checkOpExists(m.node_ops.setattr,63);v(m,{atime:a,mtime:l})},open(r,a,l=438){if(r==="")throw new M.ErrnoError(44);a=typeof a=="string"?wt(a):a,a&64?l=l&4095|32768:l=0;var u,m;if(typeof r=="object")u=r;else{m=r.endsWith("/");var v=M.lookupPath(r,{follow:!(a&131072),noent_okay:!0});u=v.node,r=v.path}var w=!1;if(a&64)if(u){if(a&128)throw new M.ErrnoError(20)}else{if(m)throw new M.ErrnoError(31);u=M.mknod(r,l|511,0),w=!0}if(!u)throw new M.ErrnoError(44);if(M.isChrdev(u.mode)&&(a&=-513),a&65536&&!M.isDir(u.mode))throw new M.ErrnoError(54);if(!w){var A=M.mayOpen(u,a);if(A)throw new M.ErrnoError(A)}a&512&&!w&&M.truncate(u,0),a&=-131713;var N=M.createStream({node:u,path:M.getPath(u),flags:a,seekable:!0,position:0,stream_ops:u.stream_ops,ungotten:[],error:!1});return N.stream_ops.open&&N.stream_ops.open(N),w&&M.chmod(u,l&511),t.logReadFiles&&!(a&1)&&(r in M.readFiles||(M.readFiles[r]=1)),N},close(r){if(M.isClosed(r))throw new M.ErrnoError(8);r.getdents&&(r.getdents=null);try{r.stream_ops.close&&r.stream_ops.close(r)}catch(a){throw a}finally{M.closeStream(r.fd)}r.fd=null},isClosed(r){return r.fd===null},llseek(r,a,l){if(M.isClosed(r))throw new M.ErrnoError(8);if(!r.seekable||!r.stream_ops.llseek)throw new M.ErrnoError(70);if(l!=0&&l!=1&&l!=2)throw new M.ErrnoError(28);return r.position=r.stream_ops.llseek(r,a,l),r.ungotten=[],r.position},read(r,a,l,u,m){if(P(l>=0),u<0||m<0)throw new M.ErrnoError(28);if(M.isClosed(r))throw new M.ErrnoError(8);if((r.flags&2097155)===1)throw new M.ErrnoError(8);if(M.isDir(r.node.mode))throw new M.ErrnoError(31);if(!r.stream_ops.read)throw new M.ErrnoError(28);var v=typeof m<"u";if(!v)m=r.position;else if(!r.seekable)throw new M.ErrnoError(70);var w=r.stream_ops.read(r,a,l,u,m);return v||(r.position+=w),w},write(r,a,l,u,m,v){if(P(l>=0),u<0||m<0)throw new M.ErrnoError(28);if(M.isClosed(r))throw new M.ErrnoError(8);if((r.flags&2097155)===0)throw new M.ErrnoError(8);if(M.isDir(r.node.mode))throw new M.ErrnoError(31);if(!r.stream_ops.write)throw new M.ErrnoError(28);r.seekable&&r.flags&1024&&M.llseek(r,0,2);var w=typeof m<"u";if(!w)m=r.position;else if(!r.seekable)throw new M.ErrnoError(70);var A=r.stream_ops.write(r,a,l,u,m,v);return w||(r.position+=A),A},mmap(r,a,l,u,m){if((u&2)!==0&&(m&2)===0&&(r.flags&2097155)!==2)throw new M.ErrnoError(2);if((r.flags&2097155)===1)throw new M.ErrnoError(2);if(!r.stream_ops.mmap)throw new M.ErrnoError(43);if(!a)throw new M.ErrnoError(28);return r.stream_ops.mmap(r,a,l,u,m)},msync(r,a,l,u,m){return P(l>=0),r.stream_ops.msync?r.stream_ops.msync(r,a,l,u,m):0},ioctl(r,a,l){if(!r.stream_ops.ioctl)throw new M.ErrnoError(59);return r.stream_ops.ioctl(r,a,l)},readFile(r,a={}){if(a.flags=a.flags||0,a.encoding=a.encoding||"binary",a.encoding!=="utf8"&&a.encoding!=="binary")throw new Error(`Invalid encoding type "${a.encoding}"`);var l=M.open(r,a.flags),u=M.stat(r),m=u.size,v=new Uint8Array(m);return M.read(l,v,0,m,0),a.encoding==="utf8"&&(v=vt(v)),M.close(l),v},writeFile(r,a,l={}){l.flags=l.flags||577;var u=M.open(r,l.flags,l.mode);if(typeof a=="string"&&(a=new Uint8Array(re(a))),ArrayBuffer.isView(a))M.write(u,a,0,a.byteLength,void 0,l.canOwn);else throw new Error("Unsupported data type");M.close(u)},cwd:()=>M.currentPath,chdir(r){var a=M.lookupPath(r,{follow:!0});if(a.node===null)throw new M.ErrnoError(44);if(!M.isDir(a.node.mode))throw new M.ErrnoError(54);var l=M.nodePermissions(a.node,"x");if(l)throw new M.ErrnoError(l);M.currentPath=a.path},createDefaultDirectories(){M.mkdir("/tmp"),M.mkdir("/home"),M.mkdir("/home/web_user")},createDefaultDevices(){M.mkdir("/dev"),M.registerDevice(M.makedev(1,3),{read:()=>0,write:(u,m,v,w,A)=>w,llseek:()=>0}),M.mkdev("/dev/null",M.makedev(1,3)),J.register(M.makedev(5,0),J.default_tty_ops),J.register(M.makedev(6,0),J.default_tty1_ops),M.mkdev("/dev/tty",M.makedev(5,0)),M.mkdev("/dev/tty1",M.makedev(6,0));var r=new Uint8Array(1024),a=0,l=()=>(a===0&&(as(r),a=r.byteLength),r[--a]);M.createDevice("/dev","random",l),M.createDevice("/dev","urandom",l),M.mkdir("/dev/shm"),M.mkdir("/dev/shm/tmp")},createSpecialDirectories(){M.mkdir("/proc");var r=M.mkdir("/proc/self");M.mkdir("/proc/self/fd"),M.mount({mount(){var a=M.createNode(r,"fd",16895,73);return a.stream_ops={llseek:fe.stream_ops.llseek},a.node_ops={lookup(l,u){var m=+u,v=M.getStreamChecked(m),w={parent:null,mount:{mountpoint:"fake"},node_ops:{readlink:()=>v.path},id:m+1};return w.parent=w,w},readdir(){return Array.from(M.streams.entries()).filter(([l,u])=>u).map(([l,u])=>l.toString())}},a}},{},"/proc/self/fd")},createStandardStreams(r,a,l){r?M.createDevice("/dev","stdin",r):M.symlink("/dev/tty","/dev/stdin"),a?M.createDevice("/dev","stdout",null,a):M.symlink("/dev/tty","/dev/stdout"),l?M.createDevice("/dev","stderr",null,l):M.symlink("/dev/tty1","/dev/stderr");var u=M.open("/dev/stdin",0),m=M.open("/dev/stdout",1),v=M.open("/dev/stderr",1);P(u.fd===0,`invalid handle for stdin (${u.fd})`),P(m.fd===1,`invalid handle for stdout (${m.fd})`),P(v.fd===2,`invalid handle for stderr (${v.fd})`)},staticInit(){M.nameTable=new Array(4096),M.mount(fe,{},"/"),M.createDefaultDirectories(),M.createDefaultDevices(),M.createSpecialDirectories(),M.filesystems={MEMFS:fe}},init(r,a,l){P(!M.initialized,"FS.init was previously called. If you want to initialize later with custom parameters, remove any earlier calls (note that one is automatically added to the generated code)"),M.initialized=!0,r??=t.stdin,a??=t.stdout,l??=t.stderr,M.createStandardStreams(r,a,l)},quit(){M.initialized=!1,La(0);for(var r of M.streams)r&&M.close(r)},findObject(r,a){var l=M.analyzePath(r,a);return l.exists?l.object:null},analyzePath(r,a){try{var l=M.lookupPath(r,{follow:!a});r=l.path}catch{}var u={isRoot:!1,exists:!1,error:0,name:null,path:null,object:null,parentExists:!1,parentPath:null,parentObject:null};try{var l=M.lookupPath(r,{parent:!0});u.parentExists=!0,u.parentPath=l.path,u.parentObject=l.node,u.name=bt.basename(r),l=M.lookupPath(r,{follow:!a}),u.exists=!0,u.path=l.path,u.object=l.node,u.name=l.node.name,u.isRoot=l.path==="/"}catch(m){u.error=m.errno}return u},createPath(r,a,l,u){r=typeof r=="string"?r:M.getPath(r);for(var m=a.split("/").reverse();m.length;){var v=m.pop();if(v){var w=bt.join2(r,v);try{M.mkdir(w)}catch(A){if(A.errno!=20)throw A}r=w}}return w},createFile(r,a,l,u,m){var v=bt.join2(typeof r=="string"?r:M.getPath(r),a),w=Ut(u,m);return M.create(v,w)},createDataFile(r,a,l,u,m,v){var w=a;r&&(r=typeof r=="string"?r:M.getPath(r),w=a?bt.join2(r,a):r);var A=Ut(u,m),N=M.create(w,A);if(l){if(typeof l=="string"){for(var j=new Array(l.length),Q=0,oe=l.length;Q<oe;++Q)j[Q]=l.charCodeAt(Q);l=j}M.chmod(N,A|146);var he=M.open(N,577);M.write(he,l,0,l.length,0,v),M.close(he),M.chmod(N,A)}},createDevice(r,a,l,u){var m=bt.join2(typeof r=="string"?r:M.getPath(r),a),v=Ut(!!l,!!u);M.createDevice.major??=64;var w=M.makedev(M.createDevice.major++,0);return M.registerDevice(w,{open(A){A.seekable=!1},close(A){u?.buffer?.length&&u(10)},read(A,N,j,Q,oe){for(var he=0,ue=0;ue<Q;ue++){var _e;try{_e=l()}catch{throw new M.ErrnoError(29)}if(_e===void 0&&he===0)throw new M.ErrnoError(6);if(_e==null)break;he++,N[j+ue]=_e}return he&&(A.node.atime=Date.now()),he},write(A,N,j,Q,oe){for(var he=0;he<Q;he++)try{u(N[j+he])}catch{throw new M.ErrnoError(29)}return Q&&(A.node.mtime=A.node.ctime=Date.now()),he}}),M.mkdev(m,v,w)},forceLoadFile(r){if(r.isDevice||r.isFolder||r.link||r.contents)return!0;if(typeof XMLHttpRequest<"u")throw new Error("Lazy loading should have been performed (contents set) in createLazyFile, but it was not. Lazy loading only works in web workers. Use --embed-file or --preload-file in emcc on the main thread.");try{r.contents=E(r.url),r.usedBytes=r.contents.length}catch{throw new M.ErrnoError(29)}},createLazyFile(r,a,l,u,m){class v{lengthKnown=!1;chunks=[];get(ue){if(!(ue>this.length-1||ue<0)){var _e=ue%this.chunkSize,$e=ue/this.chunkSize|0;return this.getter($e)[_e]}}setDataGetter(ue){this.getter=ue}cacheLength(){var ue=new XMLHttpRequest;if(ue.open("HEAD",l,!1),ue.send(null),!(ue.status>=200&&ue.status<300||ue.status===304))throw new Error("Couldn't load "+l+". Status: "+ue.status);var _e=Number(ue.getResponseHeader("Content-length")),$e,pt=($e=ue.getResponseHeader("Accept-Ranges"))&&$e==="bytes",st=($e=ue.getResponseHeader("Content-Encoding"))&&$e==="gzip",It=1024*1024;pt||(It=_e);var xt=($t,on)=>{if($t>on)throw new Error("invalid range ("+$t+", "+on+") or no bytes requested!");if(on>_e-1)throw new Error("only "+_e+" bytes available! programmer error!");var Dt=new XMLHttpRequest;if(Dt.open("GET",l,!1),_e!==It&&Dt.setRequestHeader("Range","bytes="+$t+"-"+on),Dt.responseType="arraybuffer",Dt.overrideMimeType&&Dt.overrideMimeType("text/plain; charset=x-user-defined"),Dt.send(null),!(Dt.status>=200&&Dt.status<300||Dt.status===304))throw new Error("Couldn't load "+l+". Status: "+Dt.status);return Dt.response!==void 0?new Uint8Array(Dt.response||[]):re(Dt.responseText||"")},tn=this;tn.setDataGetter($t=>{var on=$t*It,Dt=($t+1)*It-1;if(Dt=Math.min(Dt,_e-1),typeof tn.chunks[$t]>"u"&&(tn.chunks[$t]=xt(on,Dt)),typeof tn.chunks[$t]>"u")throw new Error("doXHR failed!");return tn.chunks[$t]}),(st||!_e)&&(It=_e=1,_e=this.getter(0).length,It=_e,D("LazyFiles on gzip forces download of the whole file when length is accessed")),this._length=_e,this._chunkSize=It,this.lengthKnown=!0}get length(){return this.lengthKnown||this.cacheLength(),this._length}get chunkSize(){return this.lengthKnown||this.cacheLength(),this._chunkSize}}if(typeof XMLHttpRequest<"u"){if(!s)throw"Cannot do synchronous binary XHRs outside webworkers in modern browsers. Use --embed-file or --preload-file in emcc";var w=new v,A={isDevice:!1,contents:w}}else var A={isDevice:!1,url:l};var N=M.createFile(r,a,A,u,m);A.contents?N.contents=A.contents:A.url&&(N.contents=null,N.url=A.url),Object.defineProperties(N,{usedBytes:{get:function(){return this.contents.length}}});var j={},Q=Object.keys(N.stream_ops);Q.forEach(he=>{var ue=N.stream_ops[he];j[he]=(..._e)=>(M.forceLoadFile(N),ue(..._e))});function oe(he,ue,_e,$e,pt){var st=he.node.contents;if(pt>=st.length)return 0;var It=Math.min(st.length-pt,$e);if(P(It>=0),st.slice)for(var xt=0;xt<It;xt++)ue[_e+xt]=st[pt+xt];else for(var xt=0;xt<It;xt++)ue[_e+xt]=st.get(pt+xt);return It}return j.read=(he,ue,_e,$e,pt)=>(M.forceLoadFile(N),oe(he,ue,_e,$e,pt)),j.mmap=(he,ue,_e,$e,pt)=>{M.forceLoadFile(N);var st=Ae();if(!st)throw new M.ErrnoError(48);return oe(he,et,st,ue,_e),{ptr:st,allocated:!0}},N.stream_ops=j,N},absolutePath(){G("FS.absolutePath has been removed; use PATH_FS.resolve instead")},createFolder(){G("FS.createFolder has been removed; use FS.mkdir instead")},createLink(){G("FS.createLink has been removed; use FS.symlink instead")},joinPath(){G("FS.joinPath has been removed; use PATH.join instead")},mmapAlloc(){G("FS.mmapAlloc has been replaced by the top level function mmapAlloc")},standardizePath(){G("FS.standardizePath has been removed; use PATH.normalize instead")}},be={DEFAULT_POLLMASK:5,calculateAt(r,a,l){if(bt.isAbs(a))return a;var u;if(r===-100)u=M.cwd();else{var m=be.getStreamFromFD(r);u=m.path}if(a.length==0){if(!l)throw new M.ErrnoError(44);return u}return u+"/"+a},writeStat(r,a){se[r>>2]=a.dev,se[r+4>>2]=a.mode,Me[r+8>>2]=a.nlink,se[r+12>>2]=a.uid,se[r+16>>2]=a.gid,se[r+20>>2]=a.rdev,Tt[r+24>>3]=BigInt(a.size),se[r+32>>2]=4096,se[r+36>>2]=a.blocks;var l=a.atime.getTime(),u=a.mtime.getTime(),m=a.ctime.getTime();return Tt[r+40>>3]=BigInt(Math.floor(l/1e3)),Me[r+48>>2]=l%1e3*1e3*1e3,Tt[r+56>>3]=BigInt(Math.floor(u/1e3)),Me[r+64>>2]=u%1e3*1e3*1e3,Tt[r+72>>3]=BigInt(Math.floor(m/1e3)),Me[r+80>>2]=m%1e3*1e3*1e3,Tt[r+88>>3]=BigInt(a.ino),0},writeStatFs(r,a){se[r+4>>2]=a.bsize,se[r+40>>2]=a.bsize,se[r+8>>2]=a.blocks,se[r+12>>2]=a.bfree,se[r+16>>2]=a.bavail,se[r+20>>2]=a.files,se[r+24>>2]=a.ffree,se[r+28>>2]=a.fsid,se[r+44>>2]=a.flags,se[r+36>>2]=a.namelen},doMsync(r,a,l,u,m){if(!M.isFile(a.node.mode))throw new M.ErrnoError(43);if(u&2)return 0;var v=ct.slice(r,r+l);M.msync(a,v,m,l,u)},getStreamFromFD(r){var a=M.getStreamChecked(r);return a},varargs:void 0,getStr(r){var a=ot(r);return a}};function an(r,a,l){try{var u=be.getStreamFromFD(r);if(P(!l),u.fd===a)return-28;if(a<0||a>=M.MAX_OPEN_FDS)return-8;var m=M.getStream(a);return m&&M.close(m),M.dupStream(u,a).fd}catch(v){if(typeof M>"u"||v.name!=="ErrnoError")throw v;return-v.errno}}var ut=()=>{P(be.varargs!=null);var r=se[+be.varargs>>2];return be.varargs+=4,r},Zt=ut;function En(r,a,l){be.varargs=l;try{var u=be.getStreamFromFD(r);switch(a){case 0:{var m=ut();if(m<0)return-28;for(;M.streams[m];)m++;var v;return v=M.dupStream(u,m),v.fd}case 1:case 2:return 0;case 3:return u.flags;case 4:{var m=ut();return u.flags|=m,0}case 12:{var m=Zt(),w=0;return ce[m+w>>1]=2,0}case 13:case 14:return 0}return-28}catch(A){if(typeof M>"u"||A.name!=="ErrnoError")throw A;return-A.errno}}function Zn(r,a){try{return be.writeStat(a,M.fstat(r))}catch(l){if(typeof M>"u"||l.name!=="ErrnoError")throw l;return-l.errno}}function mi(r,a,l){be.varargs=l;try{var u=be.getStreamFromFD(r);switch(a){case 21509:return u.tty?0:-59;case 21505:{if(!u.tty)return-59;if(u.tty.ops.ioctl_tcgets){var m=u.tty.ops.ioctl_tcgets(u),v=Zt();se[v>>2]=m.c_iflag||0,se[v+4>>2]=m.c_oflag||0,se[v+8>>2]=m.c_cflag||0,se[v+12>>2]=m.c_lflag||0;for(var w=0;w<32;w++)et[v+w+17]=m.c_cc[w]||0;return 0}return 0}case 21510:case 21511:case 21512:return u.tty?0:-59;case 21506:case 21507:case 21508:{if(!u.tty)return-59;if(u.tty.ops.ioctl_tcsets){for(var v=Zt(),A=se[v>>2],N=se[v+4>>2],j=se[v+8>>2],Q=se[v+12>>2],oe=[],w=0;w<32;w++)oe.push(et[v+w+17]);return u.tty.ops.ioctl_tcsets(u.tty,a,{c_iflag:A,c_oflag:N,c_cflag:j,c_lflag:Q,c_cc:oe})}return 0}case 21519:{if(!u.tty)return-59;var v=Zt();return se[v>>2]=0,0}case 21520:return u.tty?-28:-59;case 21531:{var v=Zt();return M.ioctl(u,a,v)}case 21523:{if(!u.tty)return-59;if(u.tty.ops.ioctl_tiocgwinsz){var he=u.tty.ops.ioctl_tiocgwinsz(u.tty),v=Zt();ce[v>>1]=he[0],ce[v+2>>1]=he[1]}return 0}case 21524:return u.tty?0:-59;case 21515:return u.tty?0:-59;default:return-28}}catch(ue){if(typeof M>"u"||ue.name!=="ErrnoError")throw ue;return-ue.errno}}function At(r,a){try{return r=be.getStr(r),be.writeStat(a,M.lstat(r))}catch(l){if(typeof M>"u"||l.name!=="ErrnoError")throw l;return-l.errno}}function Wt(r,a,l,u){try{a=be.getStr(a);var m=u&256,v=u&4096;return u=u&-6401,P(!u,`unknown flags in __syscall_newfstatat: ${u}`),a=be.calculateAt(r,a,v),be.writeStat(l,m?M.lstat(a):M.stat(a))}catch(w){if(typeof M>"u"||w.name!=="ErrnoError")throw w;return-w.errno}}function Un(r,a,l,u){be.varargs=u;try{a=be.getStr(a),a=be.calculateAt(r,a);var m=u?ut():0;return M.open(a,l,m).fd}catch(v){if(typeof M>"u"||v.name!=="ErrnoError")throw v;return-v.errno}}function zt(r,a){try{return r=be.getStr(r),be.writeStat(a,M.stat(r))}catch(l){if(typeof M>"u"||l.name!=="ErrnoError")throw l;return-l.errno}}var Nn=()=>G("native code called abort()"),Ft=r=>{for(var a="";;){var l=ct[r++];if(!l)return a;a+=String.fromCharCode(l)}},Jn={},Pi={},os={},Pr=class extends Error{constructor(a){super(a),this.name="BindingError"}},_t=r=>{throw new Pr(r)};function Xh(r,a,l={}){var u=a.name;if(r||_t(`type "${u}" must have a positive integer typeid pointer`),Pi.hasOwnProperty(r)){if(l.ignoreDuplicateRegistrations)return;_t(`Cannot register type '${u}' twice`)}if(Pi[r]=a,delete os[r],Jn.hasOwnProperty(r)){var m=Jn[r];delete Jn[r],m.forEach(v=>v())}}function Mn(r,a,l={}){if(a.argPackAdvance===void 0)throw new TypeError("registerType registeredInstance requires argPackAdvance");return Xh(r,a,l)}var jl=(r,a,l)=>{switch(a){case 1:return l?u=>et[u]:u=>ct[u];case 2:return l?u=>ce[u>>1]:u=>ye[u>>1];case 4:return l?u=>se[u>>2]:u=>Me[u>>2];case 8:return l?u=>Tt[u>>3]:u=>dt[u>>3];default:throw new TypeError(`invalid integer width (${a}): ${r}`)}},Di=r=>{if(r===null)return"null";var a=typeof r;return a==="object"||a==="array"||a==="function"?r.toString():""+r},ql=(r,a,l,u)=>{if(a<l||a>u)throw new TypeError(`Passing a number "${Di(a)}" from JS side to C/C++ side to an argument of type "${r}", which is outside the valid range [${l}, ${u}]!`)},jh=(r,a,l,u,m)=>{a=Ft(a);const v=u===0n;let w=A=>A;if(v){const A=l*8;w=N=>BigInt.asUintN(A,N),m=w(m)}Mn(r,{name:a,fromWireType:w,toWireType:(A,N)=>{if(typeof N=="number")N=BigInt(N);else if(typeof N!="bigint")throw new TypeError(`Cannot convert "${Di(N)}" to ${this.name}`);return ql(a,N,u,m),N},argPackAdvance:On,readValueFromPointer:jl(a,l,!v),destructorFunction:null})},On=8,qh=(r,a,l,u)=>{a=Ft(a),Mn(r,{name:a,fromWireType:function(m){return!!m},toWireType:function(m,v){return v?l:u},argPackAdvance:On,readValueFromPointer:function(m){return this.fromWireType(ct[m])},destructorFunction:null})},Yh=r=>({count:r.count,deleteScheduled:r.deleteScheduled,preservePointerOnDelete:r.preservePointerOnDelete,ptr:r.ptr,ptrType:r.ptrType,smartPtr:r.smartPtr,smartPtrType:r.smartPtrType}),Ea=r=>{function a(l){return l.$$.ptrType.registeredClass.name}_t(a(r)+" instance already deleted")},Ma=!1,Yl=r=>{},Kh=r=>{r.smartPtr?r.smartPtrType.rawDestructor(r.smartPtr):r.ptrType.registeredClass.rawDestructor(r.ptr)},Kl=r=>{r.count.value-=1;var a=r.count.value===0;a&&Kh(r)},Zl=(r,a,l)=>{if(a===l)return r;if(l.baseClass===void 0)return null;var u=Zl(r,a,l.baseClass);return u===null?null:l.downcast(u)},Jl={},Zh={},Jh=(r,a)=>{for(a===void 0&&_t("ptr should not be undefined");r.baseClass;)a=r.upcast(a),r=r.baseClass;return a},Qh=(r,a)=>(a=Jh(r,a),Zh[a]),ed=class extends Error{constructor(a){super(a),this.name="InternalError"}},ls=r=>{throw new ed(r)},cs=(r,a)=>{(!a.ptrType||!a.ptr)&&ls("makeClassHandle requires ptr and ptrType");var l=!!a.smartPtrType,u=!!a.smartPtr;return l!==u&&ls("Both smartPtrType and smartPtr must be specified"),a.count={value:1},Dr(Object.create(r,{$$:{value:a,writable:!0}}))};function Ql(r){var a=this.getPointee(r);if(!a)return this.destructor(r),null;var l=Qh(this.registeredClass,a);if(l!==void 0){if(l.$$.count.value===0)return l.$$.ptr=a,l.$$.smartPtr=r,l.clone();var u=l.clone();return this.destructor(r),u}function m(){return this.isSmartPointer?cs(this.registeredClass.instancePrototype,{ptrType:this.pointeeType,ptr:a,smartPtrType:this,smartPtr:r}):cs(this.registeredClass.instancePrototype,{ptrType:this,ptr:r})}var v=this.registeredClass.getActualType(a),w=Jl[v];if(!w)return m.call(this);var A;this.isConst?A=w.constPointerType:A=w.pointerType;var N=Zl(a,this.registeredClass,A.registeredClass);return N===null?m.call(this):this.isSmartPointer?cs(A.registeredClass.instancePrototype,{ptrType:A,ptr:N,smartPtrType:this,smartPtr:r}):cs(A.registeredClass.instancePrototype,{ptrType:A,ptr:N})}var Dr=r=>typeof FinalizationRegistry>"u"?(Dr=a=>a,r):(Ma=new FinalizationRegistry(a=>{console.warn(a.leakWarning),Kl(a.$$)}),Dr=a=>{var l=a.$$,u=!!l.smartPtr;if(u){var m={$$:l},v=l.ptrType.registeredClass,w=new Error(`Embind found a leaked C++ instance ${v.name} <${Pe(l.ptr)}>.
We'll free it automatically in this case, but this functionality is not reliable across various environments.
Make sure to invoke .delete() manually once you're done with the instance instead.
Originally allocated`);"captureStackTrace"in Error&&Error.captureStackTrace(w,Ql),m.leakWarning=w.stack.replace(/^Error: /,""),Ma.register(a,m,a)}return a},Yl=a=>Ma.unregister(a),Dr(r)),td=()=>{let r=us.prototype;Object.assign(r,{isAliasOf(l){if(!(this instanceof us)||!(l instanceof us))return!1;var u=this.$$.ptrType.registeredClass,m=this.$$.ptr;l.$$=l.$$;for(var v=l.$$.ptrType.registeredClass,w=l.$$.ptr;u.baseClass;)m=u.upcast(m),u=u.baseClass;for(;v.baseClass;)w=v.upcast(w),v=v.baseClass;return u===v&&m===w},clone(){if(this.$$.ptr||Ea(this),this.$$.preservePointerOnDelete)return this.$$.count.value+=1,this;var l=Dr(Object.create(Object.getPrototypeOf(this),{$$:{value:Yh(this.$$)}}));return l.$$.count.value+=1,l.$$.deleteScheduled=!1,l},delete(){this.$$.ptr||Ea(this),this.$$.deleteScheduled&&!this.$$.preservePointerOnDelete&&_t("Object already scheduled for deletion"),Yl(this),Kl(this.$$),this.$$.preservePointerOnDelete||(this.$$.smartPtr=void 0,this.$$.ptr=void 0)},isDeleted(){return!this.$$.ptr},deleteLater(){return this.$$.ptr||Ea(this),this.$$.deleteScheduled&&!this.$$.preservePointerOnDelete&&_t("Object already scheduled for deletion"),this.$$.deleteScheduled=!0,this}});const a=Symbol.dispose;a&&(r[a]=r.delete)};function us(){}var hs=(r,a)=>Object.defineProperty(a,"name",{value:r}),ba=(r,a,l)=>{if(r[a].overloadTable===void 0){var u=r[a];r[a]=function(...m){return r[a].overloadTable.hasOwnProperty(m.length)||_t(`Function '${l}' called with an invalid number of arguments (${m.length}) - expects one of (${r[a].overloadTable})!`),r[a].overloadTable[m.length].apply(this,m)},r[a].overloadTable=[],r[a].overloadTable[u.argCount]=u}},wa=(r,a,l)=>{t.hasOwnProperty(r)?((l===void 0||t[r].overloadTable!==void 0&&t[r].overloadTable[l]!==void 0)&&_t(`Cannot register public name '${r}' twice`),ba(t,r,r),t[r].overloadTable.hasOwnProperty(l)&&_t(`Cannot register multiple overloads of a function with the same number of arguments (${l})!`),t[r].overloadTable[l]=a):(t[r]=a,t[r].argCount=l)},nd=48,id=57,rd=r=>{P(typeof r=="string"),r=r.replace(/[^a-zA-Z0-9_]/g,"$");var a=r.charCodeAt(0);return a>=nd&&a<=id?`_${r}`:r};function sd(r,a,l,u,m,v,w,A){this.name=r,this.constructor=a,this.instancePrototype=l,this.rawDestructor=u,this.baseClass=m,this.getActualType=v,this.upcast=w,this.downcast=A,this.pureVirtualFunctions=[]}var ds=(r,a,l)=>{for(;a!==l;)a.upcast||_t(`Expected null or instance of ${l.name}, got an instance of ${a.name}`),r=a.upcast(r),a=a.baseClass;return r};function ad(r,a){if(a===null)return this.isReference&&_t(`null is not a valid ${this.name}`),0;a.$$||_t(`Cannot pass "${Di(a)}" as a ${this.name}`),a.$$.ptr||_t(`Cannot pass deleted object as a pointer of type ${this.name}`);var l=a.$$.ptrType.registeredClass,u=ds(a.$$.ptr,l,this.registeredClass);return u}function od(r,a){var l;if(a===null)return this.isReference&&_t(`null is not a valid ${this.name}`),this.isSmartPointer?(l=this.rawConstructor(),r!==null&&r.push(this.rawDestructor,l),l):0;(!a||!a.$$)&&_t(`Cannot pass "${Di(a)}" as a ${this.name}`),a.$$.ptr||_t(`Cannot pass deleted object as a pointer of type ${this.name}`),!this.isConst&&a.$$.ptrType.isConst&&_t(`Cannot convert argument of type ${a.$$.smartPtrType?a.$$.smartPtrType.name:a.$$.ptrType.name} to parameter type ${this.name}`);var u=a.$$.ptrType.registeredClass;if(l=ds(a.$$.ptr,u,this.registeredClass),this.isSmartPointer)switch(a.$$.smartPtr===void 0&&_t("Passing raw pointer to smart pointer is illegal"),this.sharingPolicy){case 0:a.$$.smartPtrType===this?l=a.$$.smartPtr:_t(`Cannot convert argument of type ${a.$$.smartPtrType?a.$$.smartPtrType.name:a.$$.ptrType.name} to parameter type ${this.name}`);break;case 1:l=a.$$.smartPtr;break;case 2:if(a.$$.smartPtrType===this)l=a.$$.smartPtr;else{var m=a.clone();l=this.rawShare(l,Vt.toHandle(()=>m.delete())),r!==null&&r.push(this.rawDestructor,l)}break;default:_t("Unsupporting sharing policy")}return l}function ld(r,a){if(a===null)return this.isReference&&_t(`null is not a valid ${this.name}`),0;a.$$||_t(`Cannot pass "${Di(a)}" as a ${this.name}`),a.$$.ptr||_t(`Cannot pass deleted object as a pointer of type ${this.name}`),a.$$.ptrType.isConst&&_t(`Cannot convert argument of type ${a.$$.ptrType.name} to parameter type ${this.name}`);var l=a.$$.ptrType.registeredClass,u=ds(a.$$.ptr,l,this.registeredClass);return u}function fs(r){return this.fromWireType(Me[r>>2])}var cd=()=>{Object.assign(ps.prototype,{getPointee(r){return this.rawGetPointee&&(r=this.rawGetPointee(r)),r},destructor(r){this.rawDestructor?.(r)},argPackAdvance:On,readValueFromPointer:fs,fromWireType:Ql})};function ps(r,a,l,u,m,v,w,A,N,j,Q){this.name=r,this.registeredClass=a,this.isReference=l,this.isConst=u,this.isSmartPointer=m,this.pointeeType=v,this.sharingPolicy=w,this.rawGetPointee=A,this.rawConstructor=N,this.rawShare=j,this.rawDestructor=Q,!m&&a.baseClass===void 0?u?(this.toWireType=ad,this.destructorFunction=null):(this.toWireType=ld,this.destructorFunction=null):this.toWireType=od}var ec=(r,a,l)=>{t.hasOwnProperty(r)||ls("Replacing nonexistent public symbol"),t[r].overloadTable!==void 0&&l!==void 0?t[r].overloadTable[l]=a:(t[r]=a,t[r].argCount=l)},tc=[],ms,ge=r=>{var a=tc[r];return a||(tc[r]=a=ms.get(r)),P(ms.get(r)==a,"JavaScript-side Wasm function table mirror is out of date!"),a},kn=(r,a,l=!1)=>{P(!l,"Async bindings are only supported with JSPI."),r=Ft(r);function u(){var v=ge(a);return v}var m=u();return typeof m!="function"&&_t(`unknown function pointer with signature ${r}: ${a}`),m};class ud extends Error{}var nc=r=>{var a=Sc(r),l=Ft(a);return zn(a),l},Li=(r,a)=>{var l=[],u={};function m(v){if(!u[v]&&!Pi[v]){if(os[v]){os[v].forEach(m);return}l.push(v),u[v]=!0}}throw a.forEach(m),new ud(`${r}: `+l.map(nc).join([", "]))},Cn=(r,a,l)=>{r.forEach(A=>os[A]=a);function u(A){var N=l(A);N.length!==r.length&&ls("Mismatched type converter count");for(var j=0;j<r.length;++j)Mn(r[j],N[j])}var m=new Array(a.length),v=[],w=0;a.forEach((A,N)=>{Pi.hasOwnProperty(A)?m[N]=Pi[A]:(v.push(A),Jn.hasOwnProperty(A)||(Jn[A]=[]),Jn[A].push(()=>{m[N]=Pi[A],++w,w===v.length&&u(m)}))}),v.length===0&&u(m)},hd=(r,a,l,u,m,v,w,A,N,j,Q,oe,he)=>{Q=Ft(Q),v=kn(m,v),A&&=kn(w,A),j&&=kn(N,j),he=kn(oe,he);var ue=rd(Q);wa(ue,function(){Li(`Cannot construct ${Q} due to unbound types`,[u])}),Cn([r,a,l],u?[u]:[],_e=>{_e=_e[0];var $e,pt;u?($e=_e.registeredClass,pt=$e.instancePrototype):pt=us.prototype;var st=hs(Q,function(...Dt){if(Object.getPrototypeOf(this)!==It)throw new Pr(`Use 'new' to construct ${Q}`);if(xt.constructor_body===void 0)throw new Pr(`${Q} has no accessible constructor`);var Ui=xt.constructor_body[Dt.length];if(Ui===void 0)throw new Pr(`Tried to invoke ctor of ${Q} with invalid number of parameters (${Dt.length}) - expected (${Object.keys(xt.constructor_body).toString()}) parameters instead!`);return Ui.apply(this,Dt)}),It=Object.create(pt,{constructor:{value:st}});st.prototype=It;var xt=new sd(Q,st,It,he,$e,v,A,j);xt.baseClass&&(xt.baseClass.__derivedClasses??=[],xt.baseClass.__derivedClasses.push(xt));var tn=new ps(Q,xt,!0,!1,!1),$t=new ps(Q+"*",xt,!1,!1,!1),on=new ps(Q+" const*",xt,!1,!0,!1);return Jl[r]={pointerType:$t,constPointerType:on},ec(ue,st),[tn,$t,on]})},Ta=r=>{for(;r.length;){var a=r.pop(),l=r.pop();l(a)}};function ic(r){for(var a=1;a<r.length;++a)if(r[a]!==null&&r[a].destructorFunction===void 0)return!0;return!1}function dd(r,a,l,u,m){if(r<a||r>l){var v=a==l?a:`${a} to ${l}`;m(`function ${u} called with ${r} arguments, expected ${v}`)}}function fd(r,a,l,u){var m=ic(r),v=r.length-2,w=[],A=["fn"];a&&A.push("thisWired");for(var N=0;N<v;++N)w.push(`arg${N}`),A.push(`arg${N}Wired`);w=w.join(","),A=A.join(",");var j=`return function (${w}) {
`;j+=`checkArgCount(arguments.length, minArgs, maxArgs, humanName, throwBindingError);
`,m&&(j+=`var destructors = [];
`);var Q=m?"destructors":"null",oe=["humanName","throwBindingError","invoker","fn","runDestructors","retType","classParam"];a&&(j+=`var thisWired = classParam['toWireType'](${Q}, this);
`);for(var N=0;N<v;++N)j+=`var arg${N}Wired = argType${N}['toWireType'](${Q}, arg${N});
`,oe.push(`argType${N}`);if(j+=(l||u?"var rv = ":"")+`invoker(${A});
`,m)j+=`runDestructors(destructors);
`;else for(var N=a?1:2;N<r.length;++N){var he=N===1?"thisWired":"arg"+(N-2)+"Wired";r[N].destructorFunction!==null&&(j+=`${he}_dtor(${he});
`,oe.push(`${he}_dtor`))}return l&&(j+=`var ret = retType['fromWireType'](rv);
return ret;
`),j+=`}
`,oe.push("checkArgCount","minArgs","maxArgs"),j=`if (arguments.length !== ${oe.length}){ throw new Error(humanName + "Expected ${oe.length} closure arguments " + arguments.length + " given."); }
${j}`,[oe,j]}function pd(r){for(var a=r.length-2,l=r.length-1;l>=2&&r[l].optional;--l)a--;return a}function _s(r,a,l,u,m,v){var w=a.length;w<2&&_t("argTypes array size mismatch! Must at least get return value and 'this' types!"),P(!v,"Async bindings are only supported with JSPI.");for(var A=a[1]!==null&&l!==null,N=ic(a),j=a[0].name!=="void",Q=w-2,oe=pd(a),he=[r,_t,u,m,Ta,a[0],a[1]],ue=0;ue<w-2;++ue)he.push(a[ue+2]);if(!N)for(var ue=A?1:2;ue<a.length;++ue)a[ue].destructorFunction!==null&&he.push(a[ue].destructorFunction);he.push(dd,oe,Q);let[_e,$e]=fd(a,A,j,v);var pt=new Function(..._e,$e)(...he);return hs(r,pt)}var gs=(r,a)=>{for(var l=[],u=0;u<r;u++)l.push(Me[a+u*4>>2]);return l},Aa=r=>{r=r.trim();const a=r.indexOf("(");return a===-1?r:(P(r.endsWith(")"),"Parentheses for argument names should match."),r.slice(0,a))},md=(r,a,l,u,m,v,w,A,N)=>{var j=gs(l,u);a=Ft(a),a=Aa(a),v=kn(m,v,A),Cn([],[r],Q=>{Q=Q[0];var oe=`${Q.name}.${a}`;function he(){Li(`Cannot call ${oe} due to unbound types`,j)}a.startsWith("@@")&&(a=Symbol[a.substring(2)]);var ue=Q.registeredClass.constructor;return ue[a]===void 0?(he.argCount=l-1,ue[a]=he):(ba(ue,a,oe),ue[a].overloadTable[l-1]=he),Cn([],j,_e=>{var $e=[_e[0],null].concat(_e.slice(1)),pt=_s(oe,$e,null,v,w,A);if(ue[a].overloadTable===void 0?(pt.argCount=l-1,ue[a]=pt):ue[a].overloadTable[l-1]=pt,Q.registeredClass.__derivedClasses)for(const st of Q.registeredClass.__derivedClasses)st.constructor.hasOwnProperty(a)||(st.constructor[a]=pt);return[]}),[]})},_d=(r,a,l,u,m,v)=>{P(a>0);var w=gs(a,l);m=kn(u,m),Cn([],[r],A=>{A=A[0];var N=`constructor ${A.name}`;if(A.registeredClass.constructor_body===void 0&&(A.registeredClass.constructor_body=[]),A.registeredClass.constructor_body[a-1]!==void 0)throw new Pr(`Cannot register multiple constructors with identical number of parameters (${a-1}) for class '${A.name}'! Overload resolution is currently only performed using the parameter count, not actual type info!`);return A.registeredClass.constructor_body[a-1]=()=>{Li(`Cannot construct ${A.name} due to unbound types`,w)},Cn([],w,j=>(j.splice(1,0,null),A.registeredClass.constructor_body[a-1]=_s(N,j,null,m,v),[])),[]})},gd=(r,a,l,u,m,v,w,A,N,j)=>{var Q=gs(l,u);a=Ft(a),a=Aa(a),v=kn(m,v,N),Cn([],[r],oe=>{oe=oe[0];var he=`${oe.name}.${a}`;a.startsWith("@@")&&(a=Symbol[a.substring(2)]),A&&oe.registeredClass.pureVirtualFunctions.push(a);function ue(){Li(`Cannot call ${he} due to unbound types`,Q)}var _e=oe.registeredClass.instancePrototype,$e=_e[a];return $e===void 0||$e.overloadTable===void 0&&$e.className!==oe.name&&$e.argCount===l-2?(ue.argCount=l-2,ue.className=oe.name,_e[a]=ue):(ba(_e,a,he),_e[a].overloadTable[l-2]=ue),Cn([],Q,pt=>{var st=_s(he,pt,oe,v,w,N);return _e[a].overloadTable===void 0?(st.argCount=l-2,_e[a]=st):_e[a].overloadTable[l-2]=st,[]}),[]})},rc=(r,a,l)=>(r instanceof Object||_t(`${l} with invalid "this": ${r}`),r instanceof a.registeredClass.constructor||_t(`${l} incompatible with "this" of type ${r.constructor.name}`),r.$$.ptr||_t(`cannot call emscripten binding method ${l} on deleted object`),ds(r.$$.ptr,r.$$.ptrType.registeredClass,a.registeredClass)),vd=(r,a,l,u,m,v,w,A,N,j)=>{a=Ft(a),m=kn(u,m),Cn([],[r],Q=>{Q=Q[0];var oe=`${Q.name}.${a}`,he={get(){Li(`Cannot access ${oe} due to unbound types`,[l,w])},enumerable:!0,configurable:!0};return N?he.set=()=>Li(`Cannot access ${oe} due to unbound types`,[l,w]):he.set=ue=>_t(oe+" is a read-only property"),Object.defineProperty(Q.registeredClass.instancePrototype,a,he),Cn([],N?[l,w]:[l],ue=>{var _e=ue[0],$e={get(){var st=rc(this,Q,oe+" getter");return _e.fromWireType(m(v,st))},enumerable:!0};if(N){N=kn(A,N);var pt=ue[1];$e.set=function(st){var It=rc(this,Q,oe+" setter"),xt=[];N(j,It,pt.toWireType(xt,st)),Ta(xt)}}return Object.defineProperty(Q.registeredClass.instancePrototype,a,$e),[]}),[]})},xd=(r,a,l)=>{r=Ft(r),Cn([],[a],u=>(u=u[0],t[r]=u.fromWireType(l),[]))},sc=[],Bn=[0,1,,1,null,1,!0,1,!1,1],Ca=r=>{r>9&&--Bn[r+1]===0&&(P(Bn[r]!==void 0,"Decref for unallocated handle."),Bn[r]=void 0,sc.push(r))},Vt={toValue:r=>(r||_t(`Cannot use deleted val. handle = ${r}`),P(r===2||Bn[r]!==void 0&&r%2===0,`invalid handle: ${r}`),Bn[r]),toHandle:r=>{switch(r){case void 0:return 2;case null:return 4;case!0:return 6;case!1:return 8;default:{const a=sc.pop()||Bn.length;return Bn[a]=r,Bn[a+1]=1,a}}}},ac={name:"emscripten::val",fromWireType:r=>{var a=Vt.toValue(r);return Ca(r),a},toWireType:(r,a)=>Vt.toHandle(a),argPackAdvance:On,readValueFromPointer:fs,destructorFunction:null},oc=r=>Mn(r,ac),yd=(r,a,l)=>{switch(a){case 1:return l?function(u){return this.fromWireType(et[u])}:function(u){return this.fromWireType(ct[u])};case 2:return l?function(u){return this.fromWireType(ce[u>>1])}:function(u){return this.fromWireType(ye[u>>1])};case 4:return l?function(u){return this.fromWireType(se[u>>2])}:function(u){return this.fromWireType(Me[u>>2])};default:throw new TypeError(`invalid integer width (${a}): ${r}`)}},Sd=(r,a,l,u)=>{a=Ft(a);function m(){}m.values={},Mn(r,{name:a,constructor:m,fromWireType:function(v){return this.constructor.values[v]},toWireType:(v,w)=>w.value,argPackAdvance:On,readValueFromPointer:yd(a,l,u),destructorFunction:null}),wa(a,m)},Lr=(r,a)=>{var l=Pi[r];return l===void 0&&_t(`${a} has unknown type ${nc(r)}`),l},Ed=(r,a,l)=>{var u=Lr(r,"enum");a=Ft(a);var m=u.constructor,v=Object.create(u.constructor.prototype,{value:{value:l},constructor:{value:hs(`${u.name}_${a}`,function(){})}});m.values[l]=v,m[a]=v},Md=(r,a)=>{switch(a){case 4:return function(l){return this.fromWireType(We[l>>2])};case 8:return function(l){return this.fromWireType(je[l>>3])};default:throw new TypeError(`invalid float width (${a}): ${r}`)}},bd=(r,a,l)=>{a=Ft(a),Mn(r,{name:a,fromWireType:u=>u,toWireType:(u,m)=>{if(typeof m!="number"&&typeof m!="boolean")throw new TypeError(`Cannot convert ${Di(m)} to ${this.name}`);return m},argPackAdvance:On,readValueFromPointer:Md(a,l),destructorFunction:null})},wd=(r,a,l,u,m,v,w,A)=>{var N=gs(a,l);r=Ft(r),r=Aa(r),m=kn(u,m,w),wa(r,function(){Li(`Cannot call ${r} due to unbound types`,N)},a-1),Cn([],N,j=>{var Q=[j[0],null].concat(j.slice(1));return ec(r,_s(r,Q,null,m,v,w),a-1),[]})},Td=(r,a,l,u,m)=>{a=Ft(a);const v=u===0;let w=N=>N;if(v){var A=32-8*l;w=N=>N<<A>>>A,m=w(m)}Mn(r,{name:a,fromWireType:w,toWireType:(N,j)=>{if(typeof j!="number"&&typeof j!="boolean")throw new TypeError(`Cannot convert "${Di(j)}" to ${a}`);return ql(a,j,u,m),j},argPackAdvance:On,readValueFromPointer:jl(a,l,u!==0),destructorFunction:null})},Ad=(r,a,l)=>{var u=[Int8Array,Uint8Array,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array,BigInt64Array,BigUint64Array],m=u[a];function v(w){var A=Me[w>>2],N=Me[w+4>>2];return new m(et.buffer,N,A)}l=Ft(l),Mn(r,{name:l,fromWireType:v,argPackAdvance:On,readValueFromPointer:v},{ignoreDuplicateRegistrations:!0})},Cd=Object.assign({optional:!0},ac),Rd=(r,a)=>{Mn(r,Cd)},Fi=(r,a,l)=>(P(typeof l=="number","stringToUTF8(str, outPtr, maxBytesToWrite) is missing the third parameter that specifies the length of the output buffer!"),q(r,ct,a,l)),Pd=(r,a)=>{a=Ft(a),Mn(r,{name:a,fromWireType(l){for(var u=Me[l>>2],m=l+4,v,w,A=m,w=0;w<=u;++w){var N=m+w;if(w==u||ct[N]==0){var j=N-A,Q=ot(A,j);v===void 0?v=Q:(v+="\0",v+=Q),A=N+1}}return zn(l),v},toWireType(l,u){u instanceof ArrayBuffer&&(u=new Uint8Array(u));var m,v=typeof u=="string";v||ArrayBuffer.isView(u)&&u.BYTES_PER_ELEMENT==1||_t("Cannot pass non-string to std::string"),v?m=R(u):m=u.length;var w=Da(4+m+1),A=w+4;return Me[w>>2]=m,v?Fi(u,A,m+1):ct.set(u,A),l!==null&&l.push(zn,w),w},argPackAdvance:On,readValueFromPointer:fs,destructorFunction(l){zn(l)}})},lc=typeof TextDecoder<"u"?new TextDecoder("utf-16le"):void 0,Dd=(r,a)=>{P(r%2==0,"Pointer passed to UTF16ToString must be aligned to two bytes!");for(var l=r>>1,u=l+a/2,m=l;!(m>=u)&&ye[m];)++m;if(m-l>16&&lc)return lc.decode(ye.subarray(l,m));for(var v="",w=l;!(w>=u);++w){var A=ye[w];if(A==0)break;v+=String.fromCharCode(A)}return v},Ld=(r,a,l)=>{if(P(a%2==0,"Pointer passed to stringToUTF16 must be aligned to two bytes!"),P(typeof l=="number","stringToUTF16(str, outPtr, maxBytesToWrite) is missing the third parameter that specifies the length of the output buffer!"),l??=2147483647,l<2)return 0;l-=2;for(var u=a,m=l<r.length*2?l/2:r.length,v=0;v<m;++v){var w=r.charCodeAt(v);ce[a>>1]=w,a+=2}return ce[a>>1]=0,a-u},Fd=r=>r.length*2,Id=(r,a)=>{P(r%4==0,"Pointer passed to UTF32ToString must be aligned to four bytes!");for(var l="",u=0;!(u>=a/4);u++){var m=se[r+u*4>>2];if(!m)break;l+=String.fromCodePoint(m)}return l},Ud=(r,a,l)=>{if(P(a%4==0,"Pointer passed to stringToUTF32 must be aligned to four bytes!"),P(typeof l=="number","stringToUTF32(str, outPtr, maxBytesToWrite) is missing the third parameter that specifies the length of the output buffer!"),l??=2147483647,l<4)return 0;for(var u=a,m=u+l-4,v=0;v<r.length;++v){var w=r.codePointAt(v);if(w>65535&&v++,se[a>>2]=w,a+=4,a+4>m)break}return se[a>>2]=0,a-u},Nd=r=>{for(var a=0,l=0;l<r.length;++l){var u=r.codePointAt(l);u>65535&&l++,a+=4}return a},Od=(r,a,l)=>{l=Ft(l);var u,m,v,w;a===2?(u=Dd,m=Ld,w=Fd,v=A=>ye[A>>1]):a===4&&(u=Id,m=Ud,w=Nd,v=A=>Me[A>>2]),Mn(r,{name:l,fromWireType:A=>{for(var N=Me[A>>2],j,Q=A+4,oe=0;oe<=N;++oe){var he=A+4+oe*a;if(oe==N||v(he)==0){var ue=he-Q,_e=u(Q,ue);j===void 0?j=_e:(j+="\0",j+=_e),Q=he+a}}return zn(A),j},toWireType:(A,N)=>{typeof N!="string"&&_t(`Cannot pass non-string to C++ string type ${l}`);var j=w(N),Q=Da(4+j+a);return Me[Q>>2]=j/a,m(N,Q+4,j+a),A!==null&&A.push(zn,Q),Q},argPackAdvance:On,readValueFromPointer:fs,destructorFunction(A){zn(A)}})},kd=(r,a)=>{oc(r)},Bd=(r,a)=>{a=Ft(a),Mn(r,{isVoid:!0,name:a,argPackAdvance:0,fromWireType:()=>{},toWireType:(l,u)=>{}})},zd=()=>{throw new B},cc=(r,a,l)=>{var u=[],m=r.toWireType(u,l);return u.length&&(Me[a>>2]=Vt.toHandle(u)),m},Vd=(r,a,l)=>(r=Vt.toValue(r),a=Lr(a,"emval::as"),cc(a,l,r)),Hd=(r,a)=>(r=Vt.toValue(r),a=Lr(a,"emval::as"),a.toWireType(null,r)),vs=[],Gd=(r,a,l,u)=>(r=vs[r],a=Vt.toValue(a),r(null,a,l,u)),Wd={},Ra=r=>{var a=Wd[r];return a===void 0?Ft(r):a},$d=(r,a,l,u,m)=>(r=vs[r],a=Vt.toValue(a),l=Ra(l),r(a,a[l],u,m)),uc=()=>globalThis,Xd=r=>r===0?Vt.toHandle(uc()):(r=Ra(r),Vt.toHandle(uc()[r])),jd=r=>{var a=vs.length;return vs.push(r),a},qd=(r,a)=>{for(var l=new Array(r),u=0;u<r;++u)l[u]=Lr(Me[a+u*4>>2],`parameter ${u}`);return l},Yd=(r,a,l)=>{var u=qd(r,a),m=u.shift();r--;var v=`return function (obj, func, destructorsRef, args) {
`,w=0,A=[];l===0&&A.push("obj");for(var N=["retType"],j=[m],Q=0;Q<r;++Q)A.push(`arg${Q}`),N.push(`argType${Q}`),j.push(u[Q]),v+=`  var arg${Q} = argType${Q}.readValueFromPointer(args${w?"+"+w:""});
`,w+=u[Q].argPackAdvance;var oe=l===1?"new func":"func.call";v+=`  var rv = ${oe}(${A.join(", ")});
`,m.isVoid||(N.push("emval_returnValue"),j.push(cc),v+=`  return emval_returnValue(retType, destructorsRef, rv);
`),v+=`};
`;var he=new Function(...N,v)(...j),ue=`methodCaller<(${u.map(_e=>_e.name).join(", ")}) => ${m.name}>`;return jd(hs(ue,he))},Kd=(r,a)=>(r=Vt.toValue(r),a=Vt.toValue(a),Vt.toHandle(r[a])),Zd=r=>{r>9&&(Bn[r+1]+=1)},Jd=r=>(r=Vt.toValue(r),typeof r=="number"),Qd=r=>(r=Vt.toValue(r),typeof r=="string"),ef=()=>Vt.toHandle([]),tf=r=>Vt.toHandle(Ra(r)),nf=r=>{var a=Vt.toValue(r);Ta(a),Ca(r)},rf=(r,a)=>{r=Lr(r,"_emval_take_value");var l=r.readValueFromPointer(a);return Vt.toHandle(l)},sf=r=>{throw r=Vt.toValue(r),r},af=r=>r%4===0&&(r%100!==0||r%400===0),of=[0,31,60,91,121,152,182,213,244,274,305,335],lf=[0,31,59,90,120,151,181,212,243,273,304,334],hc=r=>{var a=af(r.getFullYear()),l=a?of:lf,u=l[r.getMonth()]+r.getDate()-1;return u},cf=9007199254740992,uf=-9007199254740992,dc=r=>r<uf||r>cf?NaN:Number(r);function hf(r,a){r=dc(r);var l=new Date(r*1e3);se[a>>2]=l.getSeconds(),se[a+4>>2]=l.getMinutes(),se[a+8>>2]=l.getHours(),se[a+12>>2]=l.getDate(),se[a+16>>2]=l.getMonth(),se[a+20>>2]=l.getFullYear()-1900,se[a+24>>2]=l.getDay();var u=hc(l)|0;se[a+28>>2]=u,se[a+36>>2]=-(l.getTimezoneOffset()*60);var m=new Date(l.getFullYear(),0,1),v=new Date(l.getFullYear(),6,1).getTimezoneOffset(),w=m.getTimezoneOffset(),A=(v!=w&&l.getTimezoneOffset()==Math.min(w,v))|0;se[a+32>>2]=A}var df=function(r){var a=(()=>{var l=new Date(se[r+20>>2]+1900,se[r+16>>2],se[r+12>>2],se[r+8>>2],se[r+4>>2],se[r>>2],0),u=se[r+32>>2],m=l.getTimezoneOffset(),v=new Date(l.getFullYear(),0,1),w=new Date(l.getFullYear(),6,1).getTimezoneOffset(),A=v.getTimezoneOffset(),N=Math.min(A,w);if(u<0)se[r+32>>2]=+(w!=A&&N==m);else if(u>0!=(N==m)){var j=Math.max(A,w),Q=u>0?N:j;l.setTime(l.getTime()+(Q-m)*6e4)}se[r+24>>2]=l.getDay();var oe=hc(l)|0;se[r+28>>2]=oe,se[r>>2]=l.getSeconds(),se[r+4>>2]=l.getMinutes(),se[r+8>>2]=l.getHours(),se[r+12>>2]=l.getDate(),se[r+16>>2]=l.getMonth(),se[r+20>>2]=l.getYear();var he=l.getTime();return isNaN(he)?-1:he/1e3})();return BigInt(a)},ff=(r,a,l,u)=>{var m=new Date().getFullYear(),v=new Date(m,0,1),w=new Date(m,6,1),A=v.getTimezoneOffset(),N=w.getTimezoneOffset(),j=Math.max(A,N);Me[r>>2]=j*60,se[a>>2]=+(A!=N);var Q=ue=>{var _e=ue>=0?"-":"+",$e=Math.abs(ue),pt=String(Math.floor($e/60)).padStart(2,"0"),st=String($e%60).padStart(2,"0");return`UTC${_e}${pt}${st}`},oe=Q(A),he=Q(N);P(oe),P(he),P(R(oe)<=16,`timezone name truncated to fit in TZNAME_MAX (${oe})`),P(R(he)<=16,`timezone name truncated to fit in TZNAME_MAX (${he})`),N<A?(Fi(oe,l,17),Fi(he,u,17)):(Fi(oe,u,17),Fi(he,l,17))},fc=()=>performance.now(),pc=()=>Date.now(),pf=r=>r>=0&&r<=3;function mf(r,a,l){if(!pf(r))return 28;var u;r===0?u=pc():u=fc();var m=Math.round(u*1e3*1e3);return Tt[l>>3]=BigInt(m),0}var xs=[],_f=(r,a)=>{P(Array.isArray(xs)),P(a%16==0),xs.length=0;for(var l;l=ct[r++];){var u=String.fromCharCode(l),m=["d","f","i","p"];m.push("j"),P(m.includes(u),`Invalid character ${l}("${u}") in readEmAsmArgs! Use only [${m}], and do not specify "v" for void return argument.`);var v=l!=105;v&=l!=112,a+=v&&a%8?4:0,xs.push(l==112?Me[a>>2]:l==106?Tt[a>>3]:l==105?se[a>>2]:je[a>>3]),a+=v?8:4}return xs},gf=(r,a,l)=>{var u=_f(a,l);return P(yc.hasOwnProperty(r),`No EM_ASM constant found at address ${r}.  The loaded WebAssembly file is likely out of sync with the generated JavaScript.`),yc[r](...u)},vf=(r,a,l)=>gf(r,a,l),mc=()=>2147483648,xf=()=>mc(),yf=(r,a)=>(P(a,"alignment argument is required"),Math.ceil(r/a)*a),Sf=r=>{var a=Ke.buffer,l=(r-a.byteLength+65535)/65536|0;try{return Ke.grow(l),Mt(),1}catch(u){F(`growMemory: Attempted to grow heap from ${a.byteLength} bytes to ${r} bytes, but got error: ${u}`)}},Ef=r=>{var a=ct.length;r>>>=0,P(r>a);var l=mc();if(r>l)return F(`Cannot enlarge memory, requested ${r} bytes, but the limit is ${l} bytes!`),!1;for(var u=1;u<=4;u*=2){var m=a*(1+.2/u);m=Math.min(m,r+100663296);var v=Math.min(l,yf(Math.max(r,m),65536)),w=Sf(v);if(w)return!0}return F(`Failed to grow the heap from ${a} bytes to ${v} bytes, not enough memory!`),!1},Pa={},Mf=()=>f||"./this.program",Fr=()=>{if(!Fr.strings){var r=(typeof navigator=="object"&&navigator.language||"C").replace("-","_")+".UTF-8",a={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:r,_:Mf()};for(var l in Pa)Pa[l]===void 0?delete a[l]:a[l]=Pa[l];var u=[];for(var l in a)u.push(`${l}=${a[l]}`);Fr.strings=u}return Fr.strings},bf=(r,a)=>{var l=0,u=0;for(var m of Fr()){var v=a+l;Me[r+u>>2]=v,l+=Fi(m,v,1/0)+1,u+=4}return 0},wf=(r,a)=>{var l=Fr();Me[r>>2]=l.length;var u=0;for(var m of l)u+=R(m)+1;return Me[a>>2]=u,0},_c=0,gc=()=>Se||_c>0,Tf=r=>{gc()||(t.onExit?.(r),z=!0),d(r,new ke(r))},Af=(r,a)=>{if(Hm(),gc()&&!a){var l=`program exited (with status: ${r}), but keepRuntimeAlive() is set (counter=${_c}) due to an async operation, so halting execution but not exiting the runtime or preventing further async execution (you can use emscripten_force_exit, if you want to force a true shutdown)`;Le?.(l),F(l)}Tf(r)},Cf=Af;function Rf(r){try{var a=be.getStreamFromFD(r);return M.close(a),0}catch(l){if(typeof M>"u"||l.name!=="ErrnoError")throw l;return l.errno}}var Pf=(r,a,l,u)=>{for(var m=0,v=0;v<l;v++){var w=Me[a>>2],A=Me[a+4>>2];a+=8;var N=M.read(r,et,w,A,u);if(N<0)return-1;if(m+=N,N<A)break}return m};function Df(r,a,l,u){try{var m=be.getStreamFromFD(r),v=Pf(m,a,l);return Me[u>>2]=v,0}catch(w){if(typeof M>"u"||w.name!=="ErrnoError")throw w;return w.errno}}function Lf(r,a,l,u){a=dc(a);try{if(isNaN(a))return 61;var m=be.getStreamFromFD(r);return M.llseek(m,a,l),Tt[u>>3]=BigInt(m.position),m.getdents&&a===0&&l===0&&(m.getdents=null),0}catch(v){if(typeof M>"u"||v.name!=="ErrnoError")throw v;return v.errno}}var Ff=(r,a,l,u)=>{for(var m=0,v=0;v<l;v++){var w=Me[a>>2],A=Me[a+4>>2];a+=8;var N=M.write(r,et,w,A,u);if(N<0)return-1;if(m+=N,N<A)break}return m};function If(r,a,l,u){try{var m=be.getStreamFromFD(r),v=Ff(m,a,l);return Me[u>>2]=v,0}catch(w){if(typeof M>"u"||w.name!=="ErrnoError")throw w;return w.errno}}var Uf=r=>r,Nf=r=>{var a=t["_"+r];return P(a,"Cannot call unknown function "+r+", make sure it is exported"),a},Of=(r,a)=>{P(r.length>=0,"writeArrayToMemory array must have a length (should be an array or typed array)"),et.set(r,a)},ys=r=>Tc(r),kf=r=>{var a=R(r)+1,l=ys(a);return Fi(r,l,a),l},vc=(r,a,l,u,m)=>{var v={string:_e=>{var $e=0;return _e!=null&&_e!==0&&($e=kf(_e)),$e},array:_e=>{var $e=ys(_e.length);return Of(_e,$e),$e}};function w(_e){return a==="string"?ot(_e):a==="boolean"?!!_e:_e}var A=Nf(r),N=[],j=0;if(P(a!=="array",'Return type should not be "array".'),u)for(var Q=0;Q<u.length;Q++){var oe=v[l[Q]];oe?(j===0&&(j=k()),N[Q]=oe(u[Q])):N[Q]=u[Q]}var he=A(...N);function ue(_e){return j!==0&&$(j),w(_e)}return he=ue(he),he},Bf=(r,a,l,u)=>(...m)=>vc(r,a,l,m),zf=(...r)=>M.createPath(...r),Vf=(...r)=>M.unlink(...r),Hf=(...r)=>M.createLazyFile(...r),Gf=(...r)=>M.createDevice(...r),Wf=r=>Ss(r),$f=r=>Ia(r),Xf=r=>{var a=k(),l=ys(4),u=ys(4);Cc(r,l,u);var m=Me[l>>2],v=Me[u>>2],w=ot(m);zn(m);var A;return v&&(A=ot(v),zn(v)),$(a),[w,A]},xc=r=>Xf(r);M.createPreloadedFile=He,M.staticInit(),td(),cd(),P(Bn.length===10),t.noExitRuntime&&(Se=t.noExitRuntime),t.preloadPlugins&&(Ze=t.preloadPlugins),t.print&&(D=t.print),t.printErr&&(F=t.printErr),t.wasmBinary&&(I=t.wasmBinary),Yf(),t.arguments&&t.arguments,t.thisProgram&&(f=t.thisProgram),P(typeof t.memoryInitializerPrefixURL>"u","Module.memoryInitializerPrefixURL option was removed, use Module.locateFile instead"),P(typeof t.pthreadMainPrefixURL>"u","Module.pthreadMainPrefixURL option was removed, use Module.locateFile instead"),P(typeof t.cdInitializerPrefixURL>"u","Module.cdInitializerPrefixURL option was removed, use Module.locateFile instead"),P(typeof t.filePackagePrefixURL>"u","Module.filePackagePrefixURL option was removed, use Module.locateFile instead"),P(typeof t.read>"u","Module.read option was removed"),P(typeof t.readAsync>"u","Module.readAsync option was removed (modify readAsync in JS)"),P(typeof t.readBinary>"u","Module.readBinary option was removed (modify readBinary in JS)"),P(typeof t.setWindowTitle>"u","Module.setWindowTitle option was removed (modify emscripten_set_window_title in JS)"),P(typeof t.TOTAL_MEMORY>"u","Module.TOTAL_MEMORY has been renamed Module.INITIAL_MEMORY"),P(typeof t.ENVIRONMENT>"u","Module.ENVIRONMENT has been deprecated. To force the environment, use the ENVIRONMENT compile-time option (for example, -sENVIRONMENT=web or -sENVIRONMENT=node)"),P(typeof t.STACK_SIZE>"u","STACK_SIZE can no longer be set at runtime.  Use -sSTACK_SIZE at link time"),P(typeof t.wasmMemory>"u","Use of `wasmMemory` detected.  Use -sIMPORTED_MEMORY to define wasmMemory externally"),P(typeof t.INITIAL_MEMORY>"u","Detected runtime INITIAL_MEMORY setting.  Use -sIMPORTED_MEMORY to define wasmMemory dynamically"),t.addRunDependency=U,t.removeRunDependency=b,t.ccall=vc,t.cwrap=Bf,t.FS_createPreloadedFile=He,t.FS_unlink=Vf,t.FS_createPath=zf,t.FS_createDevice=Gf,t.FS=M,t.FS_createDataFile=ze,t.FS_createLazyFile=Hf,t.MEMFS=fe;var jf=["writeI53ToI64","writeI53ToI64Clamped","writeI53ToI64Signaling","writeI53ToU64Clamped","writeI53ToU64Signaling","readI53FromI64","readI53FromU64","convertI32PairToI53","convertI32PairToI53Checked","convertU32PairToI53","getTempRet0","zeroMemory","withStackSave","inetPton4","inetNtop4","inetPton6","inetNtop6","readSockaddr","writeSockaddr","emscriptenLog","runMainThreadEmAsm","jstoi_q","autoResumeAudioContext","getDynCaller","dynCall","handleException","runtimeKeepalivePush","runtimeKeepalivePop","callUserCallback","maybeExit","asmjsMangle","HandleAllocator","getNativeTypeSize","addOnInit","addOnPostCtor","addOnPreMain","addOnExit","STACK_SIZE","STACK_ALIGN","POINTER_SIZE","ASSERTIONS","uleb128Encode","sigToWasmTypes","generateFuncType","convertJsFunctionToWasm","getEmptyTableSlot","updateTableMap","getFunctionAddress","addFunction","removeFunction","reallyNegative","unSign","strLen","reSign","formatString","intArrayToString","stringToAscii","stringToNewUTF8","registerKeyEventCallback","maybeCStringToJsString","findEventTarget","getBoundingClientRect","fillMouseEventData","registerMouseEventCallback","registerWheelEventCallback","registerUiEventCallback","registerFocusEventCallback","fillDeviceOrientationEventData","registerDeviceOrientationEventCallback","fillDeviceMotionEventData","registerDeviceMotionEventCallback","screenOrientation","fillOrientationChangeEventData","registerOrientationChangeEventCallback","fillFullscreenChangeEventData","registerFullscreenChangeEventCallback","JSEvents_requestFullscreen","JSEvents_resizeCanvasForFullscreen","registerRestoreOldStyle","hideEverythingExceptGivenElement","restoreHiddenElements","setLetterbox","softFullscreenResizeWebGLRenderTarget","doRequestFullscreen","fillPointerlockChangeEventData","registerPointerlockChangeEventCallback","registerPointerlockErrorEventCallback","requestPointerLock","fillVisibilityChangeEventData","registerVisibilityChangeEventCallback","registerTouchEventCallback","fillGamepadEventData","registerGamepadEventCallback","registerBeforeUnloadEventCallback","fillBatteryEventData","battery","registerBatteryEventCallback","setCanvasElementSize","getCanvasElementSize","jsStackTrace","getCallstack","convertPCtoSourceLocation","wasiRightsToMuslOFlags","wasiOFlagsToMuslOFlags","safeSetTimeout","setImmediateWrapped","safeRequestAnimationFrame","clearImmediateWrapped","registerPostMainLoop","registerPreMainLoop","getPromise","makePromise","idsToPromises","makePromiseCallback","Browser_asyncPrepareDataCounter","arraySum","addDays","getSocketFromFD","getSocketAddress","FS_mkdirTree","_setNetworkCallback","heapObjectForWebGLType","toTypedArrayIndex","webgl_enable_ANGLE_instanced_arrays","webgl_enable_OES_vertex_array_object","webgl_enable_WEBGL_draw_buffers","webgl_enable_WEBGL_multi_draw","webgl_enable_EXT_polygon_offset_clamp","webgl_enable_EXT_clip_control","webgl_enable_WEBGL_polygon_mode","emscriptenWebGLGet","computeUnpackAlignedImageSize","colorChannelsInGlTextureFormat","emscriptenWebGLGetTexPixelData","emscriptenWebGLGetUniform","webglGetUniformLocation","webglPrepareUniformLocationsBeforeFirstUse","webglGetLeftBracePos","emscriptenWebGLGetVertexAttrib","__glGetActiveAttribOrUniform","writeGLArray","registerWebGlEventCallback","runAndAbortIfError","ALLOC_NORMAL","ALLOC_STACK","allocate","writeStringToMemory","writeAsciiToMemory","demangle","stackTrace","getFunctionArgsName","createJsInvokerSignature","PureVirtualError","registerInheritedInstance","unregisterInheritedInstance","getInheritedInstanceCount","getLiveInheritedInstances","setDelayFunction","count_emval_handles"];jf.forEach(ve);var qf=["run","out","err","callMain","abort","wasmMemory","wasmExports","HEAPF32","HEAPF64","HEAP8","HEAPU8","HEAP16","HEAPU16","HEAP32","HEAPU32","HEAP64","HEAPU64","writeStackCookie","checkStackCookie","INT53_MAX","INT53_MIN","bigintToI53Checked","stackSave","stackRestore","stackAlloc","setTempRet0","ptrToString","exitJS","getHeapMax","growMemory","ENV","ERRNO_CODES","strError","DNS","Protocols","Sockets","timers","warnOnce","readEmAsmArgsArray","readEmAsmArgs","runEmAsmFunction","getExecutableName","keepRuntimeAlive","asyncLoad","alignMemory","mmapAlloc","wasmTable","getUniqueRunDependency","noExitRuntime","addOnPreRun","addOnPostRun","freeTableIndexes","functionsInTableMap","setValue","getValue","PATH","PATH_FS","UTF8Decoder","UTF8ArrayToString","UTF8ToString","stringToUTF8Array","stringToUTF8","lengthBytesUTF8","intArrayFromString","AsciiToString","UTF16Decoder","UTF16ToString","stringToUTF16","lengthBytesUTF16","UTF32ToString","stringToUTF32","lengthBytesUTF32","stringToUTF8OnStack","writeArrayToMemory","JSEvents","specialHTMLTargets","findCanvasEventTarget","currentFullscreenStrategy","restoreOldWindowedStyle","UNWIND_CACHE","ExitStatus","getEnvStrings","checkWasiClock","doReadv","doWritev","initRandomFill","randomFill","emSetImmediate","emClearImmediate_deps","emClearImmediate","promiseMap","uncaughtExceptionCount","exceptionLast","exceptionCaught","ExceptionInfo","findMatchingCatch","getExceptionMessageCommon","Browser","requestFullscreen","requestFullScreen","setCanvasSize","getUserMedia","createContext","getPreloadedImageData__data","wget","MONTH_DAYS_REGULAR","MONTH_DAYS_LEAP","MONTH_DAYS_REGULAR_CUMULATIVE","MONTH_DAYS_LEAP_CUMULATIVE","isLeapYear","ydayFromDate","SYSCALLS","preloadPlugins","FS_modeStringToFlags","FS_getMode","FS_stdin_getChar_buffer","FS_stdin_getChar","FS_readFile","FS_root","FS_mounts","FS_devices","FS_streams","FS_nextInode","FS_nameTable","FS_currentPath","FS_initialized","FS_ignorePermissions","FS_filesystems","FS_syncFSRequests","FS_readFiles","FS_lookupPath","FS_getPath","FS_hashName","FS_hashAddNode","FS_hashRemoveNode","FS_lookupNode","FS_createNode","FS_destroyNode","FS_isRoot","FS_isMountpoint","FS_isFile","FS_isDir","FS_isLink","FS_isChrdev","FS_isBlkdev","FS_isFIFO","FS_isSocket","FS_flagsToPermissionString","FS_nodePermissions","FS_mayLookup","FS_mayCreate","FS_mayDelete","FS_mayOpen","FS_checkOpExists","FS_nextfd","FS_getStreamChecked","FS_getStream","FS_createStream","FS_closeStream","FS_dupStream","FS_doSetAttr","FS_chrdev_stream_ops","FS_major","FS_minor","FS_makedev","FS_registerDevice","FS_getDevice","FS_getMounts","FS_syncfs","FS_mount","FS_unmount","FS_lookup","FS_mknod","FS_statfs","FS_statfsStream","FS_statfsNode","FS_create","FS_mkdir","FS_mkdev","FS_symlink","FS_rename","FS_rmdir","FS_readdir","FS_readlink","FS_stat","FS_fstat","FS_lstat","FS_doChmod","FS_chmod","FS_lchmod","FS_fchmod","FS_doChown","FS_chown","FS_lchown","FS_fchown","FS_doTruncate","FS_truncate","FS_ftruncate","FS_utime","FS_open","FS_close","FS_isClosed","FS_llseek","FS_read","FS_write","FS_mmap","FS_msync","FS_ioctl","FS_writeFile","FS_cwd","FS_chdir","FS_createDefaultDirectories","FS_createDefaultDevices","FS_createSpecialDirectories","FS_createStandardStreams","FS_staticInit","FS_init","FS_quit","FS_findObject","FS_analyzePath","FS_createFile","FS_forceLoadFile","FS_absolutePath","FS_createFolder","FS_createLink","FS_joinPath","FS_mmapAlloc","FS_standardizePath","TTY","PIPEFS","SOCKFS","tempFixedLengthArray","miniTempWebGLFloatBuffers","miniTempWebGLIntBuffers","GL","AL","GLUT","EGL","GLEW","IDBStore","SDL","SDL_gfx","allocateUTF8","allocateUTF8OnStack","print","printErr","jstoi_s","InternalError","BindingError","throwInternalError","throwBindingError","registeredTypes","awaitingDependencies","typeDependencies","tupleRegistrations","structRegistrations","sharedRegisterType","whenDependentTypesAreResolved","getTypeName","getFunctionName","heap32VectorToArray","requireRegisteredType","usesDestructorStack","checkArgCount","getRequiredArgCount","createJsInvoker","UnboundTypeError","GenericWireTypeSize","EmValType","EmValOptionalType","throwUnboundTypeError","ensureOverloadTable","exposePublicSymbol","replacePublicSymbol","createNamedFunction","embindRepr","registeredInstances","getBasestPointer","getInheritedInstance","registeredPointers","registerType","integerReadValueFromPointer","enumReadValueFromPointer","floatReadValueFromPointer","assertIntegerRange","readPointer","runDestructors","craftInvokerFunction","embind__requireFunction","genericPointerToWireType","constNoSmartPtrRawPointerToWireType","nonConstNoSmartPtrRawPointerToWireType","init_RegisteredPointer","RegisteredPointer","RegisteredPointer_fromWireType","runDestructor","releaseClassHandle","finalizationRegistry","detachFinalizer_deps","detachFinalizer","attachFinalizer","makeClassHandle","init_ClassHandle","ClassHandle","throwInstanceAlreadyDeleted","deletionQueue","flushPendingDeletes","delayFunction","RegisteredClass","shallowCopyInternalPointer","downcastPointer","upcastPointer","validateThis","char_0","char_9","makeLegalFunctionName","emval_freelist","emval_handles","emval_symbols","getStringOrSymbol","Emval","emval_get_global","emval_returnValue","emval_lookupTypes","emval_methodCallers","emval_addMethodCaller"];qf.forEach(De),t.incrementExceptionRefcount=Wf,t.decrementExceptionRefcount=$f,t.getExceptionMessage=xc;function Yf(){ne("fetchSettings")}var yc={700280:()=>{typeof t<"u"&&"mjDISABLESTRING mjENABLESTRING mjFRAMESTRING mjLABELSTRING mjRNDSTRING mjTIMERSTRING mjVISSTRING".split(" ").forEach(function(r){Object.defineProperty(t,r,{get:function(){return t["get_"+r]()},set:function(a){},enumerable:!0,configurable:!0})})}},Sc=K("___getTypeName"),Da=K("_malloc"),La=K("_fflush"),zn=K("_free"),Fa=K("_emscripten_stack_get_end"),Ec=K("_strerror"),me=K("_setThrew"),Mc=K("__emscripten_tempret_set"),bc=K("_emscripten_stack_init"),wc=K("__emscripten_stack_restore"),Tc=K("__emscripten_stack_alloc"),Ac=K("_emscripten_stack_get_current"),Ia=K("___cxa_decrement_exception_refcount"),Ss=K("___cxa_increment_exception_refcount"),Cc=K("___get_exception_message"),Rc=K("___cxa_can_catch"),Pc=K("___cxa_get_exception_ptr");function Kf(r){Sc=ae("__getTypeName",1),Da=ae("malloc",1),La=ae("fflush",1),zn=ae("free",1),Fa=r.emscripten_stack_get_end,r.emscripten_stack_get_base,Ec=ae("strerror",1),me=ae("setThrew",2),Mc=ae("_emscripten_tempret_set",1),bc=r.emscripten_stack_init,r.emscripten_stack_get_free,wc=r._emscripten_stack_restore,Tc=r._emscripten_stack_alloc,Ac=r.emscripten_stack_get_current,Ia=ae("__cxa_decrement_exception_refcount",1),Ss=ae("__cxa_increment_exception_refcount",1),Cc=ae("__get_exception_message",3),Rc=ae("__cxa_can_catch",3),Pc=ae("__cxa_get_exception_ptr",1)}var Dc={__assert_fail:An,__cxa_begin_catch:Tr,__cxa_current_primary_exception:xa,__cxa_end_catch:ns,__cxa_find_matching_catch_2:is,__cxa_find_matching_catch_3:Ji,__cxa_rethrow:Cr,__cxa_rethrow_primary_exception:Qi,__cxa_throw:rs,__cxa_uncaught_exceptions:ss,__resumeException:ya,__syscall_dup3:an,__syscall_fcntl64:En,__syscall_fstat64:Zn,__syscall_ioctl:mi,__syscall_lstat64:At,__syscall_newfstatat:Wt,__syscall_openat:Un,__syscall_stat64:zt,_abort_js:Nn,_embind_register_bigint:jh,_embind_register_bool:qh,_embind_register_class:hd,_embind_register_class_class_function:md,_embind_register_class_constructor:_d,_embind_register_class_function:gd,_embind_register_class_property:vd,_embind_register_constant:xd,_embind_register_emval:oc,_embind_register_enum:Sd,_embind_register_enum_value:Ed,_embind_register_float:bd,_embind_register_function:wd,_embind_register_integer:Td,_embind_register_memory_view:Ad,_embind_register_optional:Rd,_embind_register_std_string:Pd,_embind_register_std_wstring:Od,_embind_register_user_type:kd,_embind_register_void:Bd,_emscripten_throw_longjmp:zd,_emval_as:Vd,_emval_as_int64:Hd,_emval_call:Gd,_emval_call_method:$d,_emval_decref:Ca,_emval_get_global:Xd,_emval_get_method_caller:Yd,_emval_get_property:Kd,_emval_incref:Zd,_emval_is_number:Jd,_emval_is_string:Qd,_emval_new_array:ef,_emval_new_cstring:tf,_emval_run_destructors:nf,_emval_take_value:rf,_emval_throw:sf,_localtime_js:hf,_mktime_js:df,_tzset_js:ff,clock_time_get:mf,emscripten_asm_const_int:vf,emscripten_date_now:pc,emscripten_get_heap_max:xf,emscripten_get_now:fc,emscripten_resize_heap:Ef,environ_get:bf,environ_sizes_get:wf,exit:Cf,fd_close:Rf,fd_read:Df,fd_seek:Lf,fd_write:If,invoke_ddd:Pm,invoke_dddi:Vp,invoke_dddidi:Hp,invoke_ddidi:zp,invoke_di:Gp,invoke_didd:xm,invoke_dii:Dp,invoke_diii:hp,invoke_diiii:Bp,invoke_diiiidd:Op,invoke_diiiidi:pp,invoke_diiiii:sp,invoke_diiiiii:yp,invoke_diiiiiii:Wp,invoke_diiiiiiiii:vp,invoke_diiiiiiiiiiii:xp,invoke_fiii:km,invoke_i:ap,invoke_id:im,invoke_ii:Qf,invoke_iid:em,invoke_iidiii:Cp,invoke_iidiiid:Tp,invoke_iidiiiiidi:Rp,invoke_iii:Zf,invoke_iiid:Pp,invoke_iiididdddddd:Ap,invoke_iiidiiiiiiii:wp,invoke_iiii:np,invoke_iiiidddiiiii:Xp,invoke_iiiii:up,invoke_iiiiid:_m,invoke_iiiiii:lm,invoke_iiiiiii:nm,invoke_iiiiiiii:Qp,invoke_iiiiiiiidd:gm,invoke_iiiiiiiii:Np,invoke_iiiiiiiiid:Rm,invoke_iiiiiiiiii:am,invoke_iiiiiiiiiidddiiiiiiiii:bp,invoke_iiiiiiiiiii:rm,invoke_iiiiiiiiiiii:Bm,invoke_iiiiiiiiiiiii:ym,invoke_iiij:om,invoke_iiji:sm,invoke_j:Nm,invoke_ji:Am,invoke_jiiii:cm,invoke_jij:Sm,invoke_v:tp,invoke_vi:ep,invoke_vid:tm,invoke_viddd:um,invoke_vidddd:hm,invoke_vidi:kp,invoke_vidiii:Ep,invoke_vif:Fm,invoke_vii:rp,invoke_viid:Ip,invoke_viiddi:mm,invoke_viiddidi:pm,invoke_viiddii:$p,invoke_viidi:Fp,invoke_viidii:fp,invoke_viidiii:Zp,invoke_viidiiid:Yp,invoke_viidiiiii:Mp,invoke_viidiiiiidi:Jp,invoke_viidiiiiiiii:Sp,invoke_viii:Jf,invoke_viiid:_p,invoke_viiidd:fm,invoke_viiidi:Lp,invoke_viiididdddddd:Kp,invoke_viiidiiiiiiii:qp,invoke_viiii:lp,invoke_viiiiddd:dm,invoke_viiiidi:Dm,invoke_viiiifi:Lm,invoke_viiiii:ip,invoke_viiiiid:mp,invoke_viiiiii:op,invoke_viiiiiii:dp,invoke_viiiiiiii:Up,invoke_viiiiiiiii:vm,invoke_viiiiiiiiii:wm,invoke_viiiiiiiiiidddiiiiiiiii:jp,invoke_viiiiiiiiiii:Cm,invoke_viiiiiiiiiiid:gp,invoke_viiiiiiiiiiiii:bm,invoke_viiiiiiiiiiiiiii:zm,invoke_viiiiiiiiiiiiiiiiii:Tm,invoke_viiiij:Im,invoke_viiij:cp,invoke_viij:Um,invoke_viijii:Om,invoke_vij:Em,invoke_vijjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjj:Mm,llvm_eh_typeid_for:Uf},Ii=await Ee();function Zf(r,a,l){var u=k();try{return ge(r)(a,l)}catch(m){if($(u),!(m instanceof O))throw m;me(1,0)}}function Jf(r,a,l,u){var m=k();try{ge(r)(a,l,u)}catch(v){if($(m),!(v instanceof O))throw v;me(1,0)}}function Qf(r,a){var l=k();try{return ge(r)(a)}catch(u){if($(l),!(u instanceof O))throw u;me(1,0)}}function ep(r,a){var l=k();try{ge(r)(a)}catch(u){if($(l),!(u instanceof O))throw u;me(1,0)}}function tp(r){var a=k();try{ge(r)()}catch(l){if($(a),!(l instanceof O))throw l;me(1,0)}}function np(r,a,l,u){var m=k();try{return ge(r)(a,l,u)}catch(v){if($(m),!(v instanceof O))throw v;me(1,0)}}function ip(r,a,l,u,m,v){var w=k();try{ge(r)(a,l,u,m,v)}catch(A){if($(w),!(A instanceof O))throw A;me(1,0)}}function rp(r,a,l){var u=k();try{ge(r)(a,l)}catch(m){if($(u),!(m instanceof O))throw m;me(1,0)}}function sp(r,a,l,u,m,v){var w=k();try{return ge(r)(a,l,u,m,v)}catch(A){if($(w),!(A instanceof O))throw A;me(1,0)}}function ap(r){var a=k();try{return ge(r)()}catch(l){if($(a),!(l instanceof O))throw l;me(1,0)}}function op(r,a,l,u,m,v,w){var A=k();try{ge(r)(a,l,u,m,v,w)}catch(N){if($(A),!(N instanceof O))throw N;me(1,0)}}function lp(r,a,l,u,m){var v=k();try{ge(r)(a,l,u,m)}catch(w){if($(v),!(w instanceof O))throw w;me(1,0)}}function cp(r,a,l,u,m){var v=k();try{ge(r)(a,l,u,m)}catch(w){if($(v),!(w instanceof O))throw w;me(1,0)}}function up(r,a,l,u,m){var v=k();try{return ge(r)(a,l,u,m)}catch(w){if($(v),!(w instanceof O))throw w;me(1,0)}}function hp(r,a,l,u){var m=k();try{return ge(r)(a,l,u)}catch(v){if($(m),!(v instanceof O))throw v;me(1,0)}}function dp(r,a,l,u,m,v,w,A){var N=k();try{ge(r)(a,l,u,m,v,w,A)}catch(j){if($(N),!(j instanceof O))throw j;me(1,0)}}function fp(r,a,l,u,m,v){var w=k();try{ge(r)(a,l,u,m,v)}catch(A){if($(w),!(A instanceof O))throw A;me(1,0)}}function pp(r,a,l,u,m,v,w){var A=k();try{return ge(r)(a,l,u,m,v,w)}catch(N){if($(A),!(N instanceof O))throw N;me(1,0)}}function mp(r,a,l,u,m,v,w){var A=k();try{ge(r)(a,l,u,m,v,w)}catch(N){if($(A),!(N instanceof O))throw N;me(1,0)}}function _p(r,a,l,u,m){var v=k();try{ge(r)(a,l,u,m)}catch(w){if($(v),!(w instanceof O))throw w;me(1,0)}}function gp(r,a,l,u,m,v,w,A,N,j,Q,oe,he){var ue=k();try{ge(r)(a,l,u,m,v,w,A,N,j,Q,oe,he)}catch(_e){if($(ue),!(_e instanceof O))throw _e;me(1,0)}}function vp(r,a,l,u,m,v,w,A,N,j){var Q=k();try{return ge(r)(a,l,u,m,v,w,A,N,j)}catch(oe){if($(Q),!(oe instanceof O))throw oe;me(1,0)}}function xp(r,a,l,u,m,v,w,A,N,j,Q,oe,he){var ue=k();try{return ge(r)(a,l,u,m,v,w,A,N,j,Q,oe,he)}catch(_e){if($(ue),!(_e instanceof O))throw _e;me(1,0)}}function yp(r,a,l,u,m,v,w){var A=k();try{return ge(r)(a,l,u,m,v,w)}catch(N){if($(A),!(N instanceof O))throw N;me(1,0)}}function Sp(r,a,l,u,m,v,w,A,N,j,Q,oe){var he=k();try{ge(r)(a,l,u,m,v,w,A,N,j,Q,oe)}catch(ue){if($(he),!(ue instanceof O))throw ue;me(1,0)}}function Ep(r,a,l,u,m,v){var w=k();try{ge(r)(a,l,u,m,v)}catch(A){if($(w),!(A instanceof O))throw A;me(1,0)}}function Mp(r,a,l,u,m,v,w,A,N){var j=k();try{ge(r)(a,l,u,m,v,w,A,N)}catch(Q){if($(j),!(Q instanceof O))throw Q;me(1,0)}}function bp(r,a,l,u,m,v,w,A,N,j,Q,oe,he,ue,_e,$e,pt,st,It,xt,tn,$t){var on=k();try{return ge(r)(a,l,u,m,v,w,A,N,j,Q,oe,he,ue,_e,$e,pt,st,It,xt,tn,$t)}catch(Dt){if($(on),!(Dt instanceof O))throw Dt;me(1,0)}}function wp(r,a,l,u,m,v,w,A,N,j,Q,oe){var he=k();try{return ge(r)(a,l,u,m,v,w,A,N,j,Q,oe)}catch(ue){if($(he),!(ue instanceof O))throw ue;me(1,0)}}function Tp(r,a,l,u,m,v,w){var A=k();try{return ge(r)(a,l,u,m,v,w)}catch(N){if($(A),!(N instanceof O))throw N;me(1,0)}}function Ap(r,a,l,u,m,v,w,A,N,j,Q,oe){var he=k();try{return ge(r)(a,l,u,m,v,w,A,N,j,Q,oe)}catch(ue){if($(he),!(ue instanceof O))throw ue;me(1,0)}}function Cp(r,a,l,u,m,v){var w=k();try{return ge(r)(a,l,u,m,v)}catch(A){if($(w),!(A instanceof O))throw A;me(1,0)}}function Rp(r,a,l,u,m,v,w,A,N,j){var Q=k();try{return ge(r)(a,l,u,m,v,w,A,N,j)}catch(oe){if($(Q),!(oe instanceof O))throw oe;me(1,0)}}function Pp(r,a,l,u){var m=k();try{return ge(r)(a,l,u)}catch(v){if($(m),!(v instanceof O))throw v;me(1,0)}}function Dp(r,a,l){var u=k();try{return ge(r)(a,l)}catch(m){if($(u),!(m instanceof O))throw m;me(1,0)}}function Lp(r,a,l,u,m,v){var w=k();try{ge(r)(a,l,u,m,v)}catch(A){if($(w),!(A instanceof O))throw A;me(1,0)}}function Fp(r,a,l,u,m){var v=k();try{ge(r)(a,l,u,m)}catch(w){if($(v),!(w instanceof O))throw w;me(1,0)}}function Ip(r,a,l,u){var m=k();try{ge(r)(a,l,u)}catch(v){if($(m),!(v instanceof O))throw v;me(1,0)}}function Up(r,a,l,u,m,v,w,A,N){var j=k();try{ge(r)(a,l,u,m,v,w,A,N)}catch(Q){if($(j),!(Q instanceof O))throw Q;me(1,0)}}function Np(r,a,l,u,m,v,w,A,N){var j=k();try{return ge(r)(a,l,u,m,v,w,A,N)}catch(Q){if($(j),!(Q instanceof O))throw Q;me(1,0)}}function Op(r,a,l,u,m,v,w){var A=k();try{return ge(r)(a,l,u,m,v,w)}catch(N){if($(A),!(N instanceof O))throw N;me(1,0)}}function kp(r,a,l,u){var m=k();try{ge(r)(a,l,u)}catch(v){if($(m),!(v instanceof O))throw v;me(1,0)}}function Bp(r,a,l,u,m){var v=k();try{return ge(r)(a,l,u,m)}catch(w){if($(v),!(w instanceof O))throw w;me(1,0)}}function zp(r,a,l,u,m){var v=k();try{return ge(r)(a,l,u,m)}catch(w){if($(v),!(w instanceof O))throw w;me(1,0)}}function Vp(r,a,l,u){var m=k();try{return ge(r)(a,l,u)}catch(v){if($(m),!(v instanceof O))throw v;me(1,0)}}function Hp(r,a,l,u,m,v){var w=k();try{return ge(r)(a,l,u,m,v)}catch(A){if($(w),!(A instanceof O))throw A;me(1,0)}}function Gp(r,a){var l=k();try{return ge(r)(a)}catch(u){if($(l),!(u instanceof O))throw u;me(1,0)}}function Wp(r,a,l,u,m,v,w,A){var N=k();try{return ge(r)(a,l,u,m,v,w,A)}catch(j){if($(N),!(j instanceof O))throw j;me(1,0)}}function $p(r,a,l,u,m,v,w){var A=k();try{ge(r)(a,l,u,m,v,w)}catch(N){if($(A),!(N instanceof O))throw N;me(1,0)}}function Xp(r,a,l,u,m,v,w,A,N,j,Q,oe){var he=k();try{return ge(r)(a,l,u,m,v,w,A,N,j,Q,oe)}catch(ue){if($(he),!(ue instanceof O))throw ue;me(1,0)}}function jp(r,a,l,u,m,v,w,A,N,j,Q,oe,he,ue,_e,$e,pt,st,It,xt,tn,$t,on){var Dt=k();try{ge(r)(a,l,u,m,v,w,A,N,j,Q,oe,he,ue,_e,$e,pt,st,It,xt,tn,$t,on)}catch(Ui){if($(Dt),!(Ui instanceof O))throw Ui;me(1,0)}}function qp(r,a,l,u,m,v,w,A,N,j,Q,oe,he){var ue=k();try{ge(r)(a,l,u,m,v,w,A,N,j,Q,oe,he)}catch(_e){if($(ue),!(_e instanceof O))throw _e;me(1,0)}}function Yp(r,a,l,u,m,v,w,A){var N=k();try{ge(r)(a,l,u,m,v,w,A)}catch(j){if($(N),!(j instanceof O))throw j;me(1,0)}}function Kp(r,a,l,u,m,v,w,A,N,j,Q,oe,he){var ue=k();try{ge(r)(a,l,u,m,v,w,A,N,j,Q,oe,he)}catch(_e){if($(ue),!(_e instanceof O))throw _e;me(1,0)}}function Zp(r,a,l,u,m,v,w){var A=k();try{ge(r)(a,l,u,m,v,w)}catch(N){if($(A),!(N instanceof O))throw N;me(1,0)}}function Jp(r,a,l,u,m,v,w,A,N,j,Q){var oe=k();try{ge(r)(a,l,u,m,v,w,A,N,j,Q)}catch(he){if($(oe),!(he instanceof O))throw he;me(1,0)}}function Qp(r,a,l,u,m,v,w,A){var N=k();try{return ge(r)(a,l,u,m,v,w,A)}catch(j){if($(N),!(j instanceof O))throw j;me(1,0)}}function em(r,a,l){var u=k();try{return ge(r)(a,l)}catch(m){if($(u),!(m instanceof O))throw m;me(1,0)}}function tm(r,a,l){var u=k();try{ge(r)(a,l)}catch(m){if($(u),!(m instanceof O))throw m;me(1,0)}}function nm(r,a,l,u,m,v,w){var A=k();try{return ge(r)(a,l,u,m,v,w)}catch(N){if($(A),!(N instanceof O))throw N;me(1,0)}}function im(r,a){var l=k();try{return ge(r)(a)}catch(u){if($(l),!(u instanceof O))throw u;me(1,0)}}function rm(r,a,l,u,m,v,w,A,N,j,Q){var oe=k();try{return ge(r)(a,l,u,m,v,w,A,N,j,Q)}catch(he){if($(oe),!(he instanceof O))throw he;me(1,0)}}function sm(r,a,l,u){var m=k();try{return ge(r)(a,l,u)}catch(v){if($(m),!(v instanceof O))throw v;me(1,0)}}function am(r,a,l,u,m,v,w,A,N,j){var Q=k();try{return ge(r)(a,l,u,m,v,w,A,N,j)}catch(oe){if($(Q),!(oe instanceof O))throw oe;me(1,0)}}function om(r,a,l,u){var m=k();try{return ge(r)(a,l,u)}catch(v){if($(m),!(v instanceof O))throw v;me(1,0)}}function lm(r,a,l,u,m,v){var w=k();try{return ge(r)(a,l,u,m,v)}catch(A){if($(w),!(A instanceof O))throw A;me(1,0)}}function cm(r,a,l,u,m){var v=k();try{return ge(r)(a,l,u,m)}catch(w){if($(v),!(w instanceof O))throw w;return me(1,0),0n}}function um(r,a,l,u,m){var v=k();try{ge(r)(a,l,u,m)}catch(w){if($(v),!(w instanceof O))throw w;me(1,0)}}function hm(r,a,l,u,m,v){var w=k();try{ge(r)(a,l,u,m,v)}catch(A){if($(w),!(A instanceof O))throw A;me(1,0)}}function dm(r,a,l,u,m,v,w,A){var N=k();try{ge(r)(a,l,u,m,v,w,A)}catch(j){if($(N),!(j instanceof O))throw j;me(1,0)}}function fm(r,a,l,u,m,v){var w=k();try{ge(r)(a,l,u,m,v)}catch(A){if($(w),!(A instanceof O))throw A;me(1,0)}}function pm(r,a,l,u,m,v,w,A){var N=k();try{ge(r)(a,l,u,m,v,w,A)}catch(j){if($(N),!(j instanceof O))throw j;me(1,0)}}function mm(r,a,l,u,m,v){var w=k();try{ge(r)(a,l,u,m,v)}catch(A){if($(w),!(A instanceof O))throw A;me(1,0)}}function _m(r,a,l,u,m,v){var w=k();try{return ge(r)(a,l,u,m,v)}catch(A){if($(w),!(A instanceof O))throw A;me(1,0)}}function gm(r,a,l,u,m,v,w,A,N,j){var Q=k();try{return ge(r)(a,l,u,m,v,w,A,N,j)}catch(oe){if($(Q),!(oe instanceof O))throw oe;me(1,0)}}function vm(r,a,l,u,m,v,w,A,N,j){var Q=k();try{ge(r)(a,l,u,m,v,w,A,N,j)}catch(oe){if($(Q),!(oe instanceof O))throw oe;me(1,0)}}function xm(r,a,l,u){var m=k();try{return ge(r)(a,l,u)}catch(v){if($(m),!(v instanceof O))throw v;me(1,0)}}function ym(r,a,l,u,m,v,w,A,N,j,Q,oe,he){var ue=k();try{return ge(r)(a,l,u,m,v,w,A,N,j,Q,oe,he)}catch(_e){if($(ue),!(_e instanceof O))throw _e;me(1,0)}}function Sm(r,a,l){var u=k();try{return ge(r)(a,l)}catch(m){if($(u),!(m instanceof O))throw m;return me(1,0),0n}}function Em(r,a,l){var u=k();try{ge(r)(a,l)}catch(m){if($(u),!(m instanceof O))throw m;me(1,0)}}function Mm(r,a,l,u,m,v,w,A,N,j,Q,oe,he,ue,_e,$e,pt,st,It,xt,tn,$t,on,Dt,Ui,Wm,$m,Xm,jm,qm,Ym,Km,Zm,Jm,Qm,e_,t_,n_,i_,r_,s_,a_,o_,l_,c_,u_,h_,d_,f_,p_,m_,__,g_,v_,x_,y_,S_,E_,M_,b_,w_,T_,A_,C_,R_,P_,D_,L_,F_,I_,U_,N_,O_,k_,B_,z_,V_,H_,G_,W_,$_,X_,j_,q_,Y_,K_){var Z_=k();try{ge(r)(a,l,u,m,v,w,A,N,j,Q,oe,he,ue,_e,$e,pt,st,It,xt,tn,$t,on,Dt,Ui,Wm,$m,Xm,jm,qm,Ym,Km,Zm,Jm,Qm,e_,t_,n_,i_,r_,s_,a_,o_,l_,c_,u_,h_,d_,f_,p_,m_,__,g_,v_,x_,y_,S_,E_,M_,b_,w_,T_,A_,C_,R_,P_,D_,L_,F_,I_,U_,N_,O_,k_,B_,z_,V_,H_,G_,W_,$_,X_,j_,q_,Y_,K_)}catch(Fc){if($(Z_),!(Fc instanceof O))throw Fc;me(1,0)}}function bm(r,a,l,u,m,v,w,A,N,j,Q,oe,he,ue){var _e=k();try{ge(r)(a,l,u,m,v,w,A,N,j,Q,oe,he,ue)}catch($e){if($(_e),!($e instanceof O))throw $e;me(1,0)}}function wm(r,a,l,u,m,v,w,A,N,j,Q){var oe=k();try{ge(r)(a,l,u,m,v,w,A,N,j,Q)}catch(he){if($(oe),!(he instanceof O))throw he;me(1,0)}}function Tm(r,a,l,u,m,v,w,A,N,j,Q,oe,he,ue,_e,$e,pt,st,It){var xt=k();try{ge(r)(a,l,u,m,v,w,A,N,j,Q,oe,he,ue,_e,$e,pt,st,It)}catch(tn){if($(xt),!(tn instanceof O))throw tn;me(1,0)}}function Am(r,a){var l=k();try{return ge(r)(a)}catch(u){if($(l),!(u instanceof O))throw u;return me(1,0),0n}}function Cm(r,a,l,u,m,v,w,A,N,j,Q,oe){var he=k();try{ge(r)(a,l,u,m,v,w,A,N,j,Q,oe)}catch(ue){if($(he),!(ue instanceof O))throw ue;me(1,0)}}function Rm(r,a,l,u,m,v,w,A,N,j){var Q=k();try{return ge(r)(a,l,u,m,v,w,A,N,j)}catch(oe){if($(Q),!(oe instanceof O))throw oe;me(1,0)}}function Pm(r,a,l){var u=k();try{return ge(r)(a,l)}catch(m){if($(u),!(m instanceof O))throw m;me(1,0)}}function Dm(r,a,l,u,m,v,w){var A=k();try{ge(r)(a,l,u,m,v,w)}catch(N){if($(A),!(N instanceof O))throw N;me(1,0)}}function Lm(r,a,l,u,m,v,w){var A=k();try{ge(r)(a,l,u,m,v,w)}catch(N){if($(A),!(N instanceof O))throw N;me(1,0)}}function Fm(r,a,l){var u=k();try{ge(r)(a,l)}catch(m){if($(u),!(m instanceof O))throw m;me(1,0)}}function Im(r,a,l,u,m,v){var w=k();try{ge(r)(a,l,u,m,v)}catch(A){if($(w),!(A instanceof O))throw A;me(1,0)}}function Um(r,a,l,u){var m=k();try{ge(r)(a,l,u)}catch(v){if($(m),!(v instanceof O))throw v;me(1,0)}}function Nm(r){var a=k();try{return ge(r)()}catch(l){if($(a),!(l instanceof O))throw l;return me(1,0),0n}}function Om(r,a,l,u,m,v){var w=k();try{ge(r)(a,l,u,m,v)}catch(A){if($(w),!(A instanceof O))throw A;me(1,0)}}function km(r,a,l,u){var m=k();try{return ge(r)(a,l,u)}catch(v){if($(m),!(v instanceof O))throw v;me(1,0)}}function Bm(r,a,l,u,m,v,w,A,N,j,Q,oe){var he=k();try{return ge(r)(a,l,u,m,v,w,A,N,j,Q,oe)}catch(ue){if($(he),!(ue instanceof O))throw ue;me(1,0)}}function zm(r,a,l,u,m,v,w,A,N,j,Q,oe,he,ue,_e,$e){var pt=k();try{ge(r)(a,l,u,m,v,w,A,N,j,Q,oe,he,ue,_e,$e)}catch(st){if($(pt),!(st instanceof O))throw st;me(1,0)}}var Lc;function Vm(){bc(),C()}function Ua(){if(Pt>0){ft=Ua;return}if(Vm(),tt(),Pt>0){ft=Ua;return}function r(){P(!Lc),Lc=!0,t.calledRun=!0,!z&&(kt(),Ne?.(t),t.onRuntimeInitialized?.(),ee("onRuntimeInitialized"),P(!t._main,'compiled without a main, but one is present. if you added it from JS, use Module["onRuntimeInitialized"]'),H())}t.setStatus?(t.setStatus("Running..."),setTimeout(()=>{setTimeout(()=>t.setStatus(""),1),r()},1)):r(),L()}function Hm(){var r=D,a=F,l=!1;D=F=u=>{l=!0};try{La(0),["stdout","stderr"].forEach(u=>{var m=M.analyzePath("/dev/"+u);if(m){var v=m.object,w=v.rdev,A=J.ttys[w];A?.output?.length&&(l=!0)}})}catch{}D=r,F=a,l&&Ie("stdio streams had content in them that was not flushed. you should set EXIT_RUNTIME to 1 (see the Emscripten FAQ), or make sure to emit a newline when you printf etc.")}function Gm(){if(t.preInit)for(typeof t.preInit=="function"&&(t.preInit=[t.preInit]);t.preInit.length>0;)t.preInit.shift()();ee("preInit")}Gm(),Ua(),mt?e=t:e=new Promise((r,a)=>{Ne=r,Le=a});for(const r of Object.keys(t))r in i||Object.defineProperty(i,r,{configurable:!0,get(){G(`Access to module property ('${r}') is no longer possible via the module constructor argument; Instead, use the result of the module constructor.`)}});return e});const ng=""+new URL("mujoco-nHt_U63c.wasm",import.meta.url).href,wo=new Float32Array(1),Uc=new Uint32Array(wo.buffer);function ig(i){wo[0]=i;const e=Uc[0];return Uc[0]=e+32767+(e>>>16&1)&4294901760,wo[0]}const Na=(i,e,t)=>Math.max(e,Math.min(t,i));async function rg(i){const e=await fetch(i);if(!e.ok)throw new Error(`${i}: HTTP ${e.status}`);return e.json()}class ha{constructor(e,t){if(e.format!=="roborigo-rl-jax-browser-mlp-v1")throw new Error(`Unsupported policy format: ${e.format}`);if(t.byteLength!==e.byteLength)throw new Error(`Policy byte length ${t.byteLength} != ${e.byteLength}`);this.manifest=e,this.buffer=t,this.inputDim=e.inputDim,this.outputDim=e.outputDim,this.mean=this.tensor("norm/mean"),this.var=this.tensor("norm/var");const n=Object.keys(e.tensors).filter(s=>s.endsWith("/w")).length;if(this.layers=Array.from({length:n},(s,o)=>{const c=this.tensor(`layers/${o}/w`),h={w:c,b:this.tensor(`layers/${o}/b`),input:c.length?this.tensor(`layers/${o}/b`).length:0};return h.input=c.length/h.b.length,e.tensors[`layers/${o}/ln_g`]&&(h.lnG=this.tensor(`layers/${o}/ln_g`),h.lnB=this.tensor(`layers/${o}/ln_b`)),h.quantized=new Float32Array(h.input),h}),!this.layers.length||this.layers.at(-1).b.length!==this.outputDim)throw new Error("Invalid actor layer shapes")}static async load(e){const t=await rg(e),n=await fetch(new URL(t.weights,new URL(e,window.location.href)));if(!n.ok)throw new Error(`${t.weights}: HTTP ${n.status}`);return new ha(t,await n.arrayBuffer())}tensor(e){const t=this.manifest.tensors[e];if(!t)throw new Error(`Missing tensor ${e}`);return new Float32Array(this.buffer,t.offset,t.length)}forward(e){if(e.length!==this.inputDim)throw new Error(`Observation ${e.length} != ${this.inputDim}`);let t=new Float32Array(this.inputDim);const n=this.manifest.normalizerEps,s=this.manifest.obsClip;for(let o=0;o<t.length;o++)t[o]=Na((e[o]-this.mean[o])/Math.sqrt(this.var[o]+n),-s,s);for(let o=0;o<this.layers.length;o++){const c=this.layers[o],h=c.quantized;for(let p=0;p<h.length;p++)h[p]=ig(t[p]);const f=new Float32Array(c.b.length),d=c.b.length;for(let p=0;p<d;p++){let g=c.b[p];for(let _=0;_<h.length;_++)g+=h[_]*c.w[_*d+p];f[p]=Math.fround(g)}if(o===this.layers.length-1)return f;if(c.lnG){let p=0;for(let x=0;x<f.length;x++)p+=f[x];p/=f.length;let g=0;for(let x=0;x<f.length;x++)g+=(f[x]-p)**2;const _=1/Math.sqrt(g/f.length+1e-6);for(let x=0;x<f.length;x++)f[x]=Math.fround((f[x]-p)*_*c.lnG[x]+c.lnB[x])}t=new Float32Array(f.length);for(let p=0;p<f.length;p++)t[p]=Math.fround(f[p]>0?f[p]:Math.expm1(f[p]))}throw new Error("Actor has no output layer")}infer(e,t){const n=this.forward(e),s=new Float32Array(this.outputDim),{dmax:o,amax:c}=this.manifest.ode;for(let h=0;h<s.length;h++)s[h]=Math.fround(Na(t[h]+Na(n[h],-o,o),-c,c));return{raw:n,action:s}}}const El="183",_r={ROTATE:0,DOLLY:1,PAN:2},mr={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},sg=0,Nc=1,ag=2,Ks=1,ih=2,Hr=3,Ci=0,mn=1,ai=2,ci=0,gr=1,Oc=2,kc=3,Bc=4,og=5,Gi=100,lg=101,cg=102,ug=103,hg=104,dg=200,fg=201,pg=202,mg=203,To=204,Ao=205,_g=206,gg=207,vg=208,xg=209,yg=210,Sg=211,Eg=212,Mg=213,bg=214,Co=0,Ro=1,Po=2,xr=3,Do=4,Lo=5,Fo=6,Io=7,rh=0,wg=1,Tg=2,Xn=0,sh=1,ah=2,oh=3,Ml=4,lh=5,ch=6,uh=7,hh=300,Yi=301,yr=302,Oa=303,ka=304,da=306,Uo=1e3,li=1001,No=1002,en=1003,Ag=1004,Es=1005,sn=1006,Ba=1007,$i=1008,vn=1009,dh=1010,fh=1011,Xr=1012,bl=1013,qn=1014,Wn=1015,hi=1016,wl=1017,Tl=1018,jr=1020,ph=35902,mh=35899,_h=1021,gh=1022,Fn=1023,di=1026,Xi=1027,vh=1028,Al=1029,Sr=1030,Cl=1031,Rl=1033,Zs=33776,Js=33777,Qs=33778,ea=33779,Oo=35840,ko=35841,Bo=35842,zo=35843,Vo=36196,Ho=37492,Go=37496,Wo=37488,$o=37489,Xo=37490,jo=37491,qo=37808,Yo=37809,Ko=37810,Zo=37811,Jo=37812,Qo=37813,el=37814,tl=37815,nl=37816,il=37817,rl=37818,sl=37819,al=37820,ol=37821,ll=36492,cl=36494,ul=36495,hl=36283,dl=36284,fl=36285,pl=36286,Cg=3200,xh=0,Rg=1,Ei="",cn="srgb",Er="srgb-linear",ra="linear",Ct="srgb",er=7680,zc=519,Pg=512,Dg=513,Lg=514,Pl=515,Fg=516,Ig=517,Dl=518,Ug=519,Vc=35044,Hc="300 es",$n=2e3,qr=2001;function Ng(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function sa(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Og(){const i=sa("canvas");return i.style.display="block",i}const Gc={};function Wc(...i){const e="THREE."+i.shift();console.log(e,...i)}function yh(i){const e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){const t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function qe(...i){i=yh(i);const e="THREE."+i.shift();{const t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function yt(...i){i=yh(i);const e="THREE."+i.shift();{const t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function aa(...i){const e=i.join(" ");e in Gc||(Gc[e]=!0,qe(...i))}function kg(i,e,t){return new Promise(function(n,s){function o(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(o,t);break;default:n()}}setTimeout(o,t)})}const Bg={[Co]:Ro,[Po]:Fo,[Do]:Io,[xr]:Lo,[Ro]:Co,[Fo]:Po,[Io]:Do,[Lo]:xr};class Zi{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const s=n[e];if(s!==void 0){const o=s.indexOf(t);o!==-1&&s.splice(o,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const s=n.slice(0);for(let o=0,c=s.length;o<c;o++)s[o].call(this,e);e.target=null}}}const nn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],ta=Math.PI/180,ml=180/Math.PI;function Jr(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(nn[i&255]+nn[i>>8&255]+nn[i>>16&255]+nn[i>>24&255]+"-"+nn[e&255]+nn[e>>8&255]+"-"+nn[e>>16&15|64]+nn[e>>24&255]+"-"+nn[t&63|128]+nn[t>>8&255]+"-"+nn[t>>16&255]+nn[t>>24&255]+nn[n&255]+nn[n>>8&255]+nn[n>>16&255]+nn[n>>24&255]).toLowerCase()}function ht(i,e,t){return Math.max(e,Math.min(t,i))}function zg(i,e){return(i%e+e)%e}function za(i,e,t){return(1-t)*i+t*e}function Ir(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function dn(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const Vg={DEG2RAD:ta};class Qe{constructor(e=0,t=0){Qe.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=ht(this.x,e.x,t.x),this.y=ht(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=ht(this.x,e,t),this.y=ht(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(ht(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(ht(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),s=Math.sin(t),o=this.x-e.x,c=this.y-e.y;return this.x=o*n-c*s+e.x,this.y=o*s+c*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class In{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,o,c,h){let f=n[s+0],d=n[s+1],p=n[s+2],g=n[s+3],_=o[c+0],x=o[c+1],E=o[c+2],T=o[c+3];if(g!==T||f!==_||d!==x||p!==E){let S=f*_+d*x+p*E+g*T;S<0&&(_=-_,x=-x,E=-E,T=-T,S=-S);let y=1-h;if(S<.9995){const D=Math.acos(S),F=Math.sin(D);y=Math.sin(y*D)/F,h=Math.sin(h*D)/F,f=f*y+_*h,d=d*y+x*h,p=p*y+E*h,g=g*y+T*h}else{f=f*y+_*h,d=d*y+x*h,p=p*y+E*h,g=g*y+T*h;const D=1/Math.sqrt(f*f+d*d+p*p+g*g);f*=D,d*=D,p*=D,g*=D}}e[t]=f,e[t+1]=d,e[t+2]=p,e[t+3]=g}static multiplyQuaternionsFlat(e,t,n,s,o,c){const h=n[s],f=n[s+1],d=n[s+2],p=n[s+3],g=o[c],_=o[c+1],x=o[c+2],E=o[c+3];return e[t]=h*E+p*g+f*x-d*_,e[t+1]=f*E+p*_+d*g-h*x,e[t+2]=d*E+p*x+h*_-f*g,e[t+3]=p*E-h*g-f*_-d*x,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,s=e._y,o=e._z,c=e._order,h=Math.cos,f=Math.sin,d=h(n/2),p=h(s/2),g=h(o/2),_=f(n/2),x=f(s/2),E=f(o/2);switch(c){case"XYZ":this._x=_*p*g+d*x*E,this._y=d*x*g-_*p*E,this._z=d*p*E+_*x*g,this._w=d*p*g-_*x*E;break;case"YXZ":this._x=_*p*g+d*x*E,this._y=d*x*g-_*p*E,this._z=d*p*E-_*x*g,this._w=d*p*g+_*x*E;break;case"ZXY":this._x=_*p*g-d*x*E,this._y=d*x*g+_*p*E,this._z=d*p*E+_*x*g,this._w=d*p*g-_*x*E;break;case"ZYX":this._x=_*p*g-d*x*E,this._y=d*x*g+_*p*E,this._z=d*p*E-_*x*g,this._w=d*p*g+_*x*E;break;case"YZX":this._x=_*p*g+d*x*E,this._y=d*x*g+_*p*E,this._z=d*p*E-_*x*g,this._w=d*p*g-_*x*E;break;case"XZY":this._x=_*p*g-d*x*E,this._y=d*x*g-_*p*E,this._z=d*p*E+_*x*g,this._w=d*p*g+_*x*E;break;default:qe("Quaternion: .setFromEuler() encountered an unknown order: "+c)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],s=t[4],o=t[8],c=t[1],h=t[5],f=t[9],d=t[2],p=t[6],g=t[10],_=n+h+g;if(_>0){const x=.5/Math.sqrt(_+1);this._w=.25/x,this._x=(p-f)*x,this._y=(o-d)*x,this._z=(c-s)*x}else if(n>h&&n>g){const x=2*Math.sqrt(1+n-h-g);this._w=(p-f)/x,this._x=.25*x,this._y=(s+c)/x,this._z=(o+d)/x}else if(h>g){const x=2*Math.sqrt(1+h-n-g);this._w=(o-d)/x,this._x=(s+c)/x,this._y=.25*x,this._z=(f+p)/x}else{const x=2*Math.sqrt(1+g-n-h);this._w=(c-s)/x,this._x=(o+d)/x,this._y=(f+p)/x,this._z=.25*x}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(ht(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,s=e._y,o=e._z,c=e._w,h=t._x,f=t._y,d=t._z,p=t._w;return this._x=n*p+c*h+s*d-o*f,this._y=s*p+c*f+o*h-n*d,this._z=o*p+c*d+n*f-s*h,this._w=c*p-n*h-s*f-o*d,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,o=e._z,c=e._w,h=this.dot(e);h<0&&(n=-n,s=-s,o=-o,c=-c,h=-h);let f=1-t;if(h<.9995){const d=Math.acos(h),p=Math.sin(d);f=Math.sin(f*d)/p,t=Math.sin(t*d)/p,this._x=this._x*f+n*t,this._y=this._y*f+s*t,this._z=this._z*f+o*t,this._w=this._w*f+c*t,this._onChangeCallback()}else this._x=this._x*f+n*t,this._y=this._y*f+s*t,this._z=this._z*f+o*t,this._w=this._w*f+c*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),o=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),o*Math.sin(t),o*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class X{constructor(e=0,t=0,n=0){X.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion($c.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion($c.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,s=this.z,o=e.elements;return this.x=o[0]*t+o[3]*n+o[6]*s,this.y=o[1]*t+o[4]*n+o[7]*s,this.z=o[2]*t+o[5]*n+o[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,o=e.elements,c=1/(o[3]*t+o[7]*n+o[11]*s+o[15]);return this.x=(o[0]*t+o[4]*n+o[8]*s+o[12])*c,this.y=(o[1]*t+o[5]*n+o[9]*s+o[13])*c,this.z=(o[2]*t+o[6]*n+o[10]*s+o[14])*c,this}applyQuaternion(e){const t=this.x,n=this.y,s=this.z,o=e.x,c=e.y,h=e.z,f=e.w,d=2*(c*s-h*n),p=2*(h*t-o*s),g=2*(o*n-c*t);return this.x=t+f*d+c*g-h*p,this.y=n+f*p+h*d-o*g,this.z=s+f*g+o*p-c*d,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,s=this.z,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s,this.y=o[1]*t+o[5]*n+o[9]*s,this.z=o[2]*t+o[6]*n+o[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=ht(this.x,e.x,t.x),this.y=ht(this.y,e.y,t.y),this.z=ht(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=ht(this.x,e,t),this.y=ht(this.y,e,t),this.z=ht(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(ht(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,s=e.y,o=e.z,c=t.x,h=t.y,f=t.z;return this.x=s*f-o*h,this.y=o*c-n*f,this.z=n*h-s*c,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Va.copy(this).projectOnVector(e),this.sub(Va)}reflect(e){return this.sub(Va.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(ht(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Va=new X,$c=new In;class rt{constructor(e,t,n,s,o,c,h,f,d){rt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,o,c,h,f,d)}set(e,t,n,s,o,c,h,f,d){const p=this.elements;return p[0]=e,p[1]=s,p[2]=h,p[3]=t,p[4]=o,p[5]=f,p[6]=n,p[7]=c,p[8]=d,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,o=this.elements,c=n[0],h=n[3],f=n[6],d=n[1],p=n[4],g=n[7],_=n[2],x=n[5],E=n[8],T=s[0],S=s[3],y=s[6],D=s[1],F=s[4],I=s[7],z=s[2],P=s[5],V=s[8];return o[0]=c*T+h*D+f*z,o[3]=c*S+h*F+f*P,o[6]=c*y+h*I+f*V,o[1]=d*T+p*D+g*z,o[4]=d*S+p*F+g*P,o[7]=d*y+p*I+g*V,o[2]=_*T+x*D+E*z,o[5]=_*S+x*F+E*P,o[8]=_*y+x*I+E*V,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],s=e[2],o=e[3],c=e[4],h=e[5],f=e[6],d=e[7],p=e[8];return t*c*p-t*h*d-n*o*p+n*h*f+s*o*d-s*c*f}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],o=e[3],c=e[4],h=e[5],f=e[6],d=e[7],p=e[8],g=p*c-h*d,_=h*f-p*o,x=d*o-c*f,E=t*g+n*_+s*x;if(E===0)return this.set(0,0,0,0,0,0,0,0,0);const T=1/E;return e[0]=g*T,e[1]=(s*d-p*n)*T,e[2]=(h*n-s*c)*T,e[3]=_*T,e[4]=(p*t-s*f)*T,e[5]=(s*o-h*t)*T,e[6]=x*T,e[7]=(n*f-d*t)*T,e[8]=(c*t-n*o)*T,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,o,c,h){const f=Math.cos(o),d=Math.sin(o);return this.set(n*f,n*d,-n*(f*c+d*h)+c+e,-s*d,s*f,-s*(-d*c+f*h)+h+t,0,0,1),this}scale(e,t){return this.premultiply(Ha.makeScale(e,t)),this}rotate(e){return this.premultiply(Ha.makeRotation(-e)),this}translate(e,t){return this.premultiply(Ha.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const Ha=new rt,Xc=new rt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),jc=new rt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Hg(){const i={enabled:!0,workingColorSpace:Er,spaces:{},convert:function(s,o,c){return this.enabled===!1||o===c||!o||!c||(this.spaces[o].transfer===Ct&&(s.r=ui(s.r),s.g=ui(s.g),s.b=ui(s.b)),this.spaces[o].primaries!==this.spaces[c].primaries&&(s.applyMatrix3(this.spaces[o].toXYZ),s.applyMatrix3(this.spaces[c].fromXYZ)),this.spaces[c].transfer===Ct&&(s.r=vr(s.r),s.g=vr(s.g),s.b=vr(s.b))),s},workingToColorSpace:function(s,o){return this.convert(s,this.workingColorSpace,o)},colorSpaceToWorking:function(s,o){return this.convert(s,o,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ei?ra:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,o=this.workingColorSpace){return s.fromArray(this.spaces[o].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,o,c){return s.copy(this.spaces[o].toXYZ).multiply(this.spaces[c].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,o){return aa("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,o)},toWorkingColorSpace:function(s,o){return aa("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,o)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Er]:{primaries:e,whitePoint:n,transfer:ra,toXYZ:Xc,fromXYZ:jc,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:cn},outputColorSpaceConfig:{drawingBufferColorSpace:cn}},[cn]:{primaries:e,whitePoint:n,transfer:Ct,toXYZ:Xc,fromXYZ:jc,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:cn}}}),i}const St=Hg();function ui(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function vr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let tr;class Gg{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{tr===void 0&&(tr=sa("canvas")),tr.width=e.width,tr.height=e.height;const s=tr.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=tr}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=sa("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const s=n.getImageData(0,0,e.width,e.height),o=s.data;for(let c=0;c<o.length;c++)o[c]=ui(o[c]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(ui(t[n]/255)*255):t[n]=ui(t[n]);return{data:t,width:e.width,height:e.height}}else return qe("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let Wg=0;class Ll{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Wg++}),this.uuid=Jr(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let o;if(Array.isArray(s)){o=[];for(let c=0,h=s.length;c<h;c++)s[c].isDataTexture?o.push(Ga(s[c].image)):o.push(Ga(s[c]))}else o=Ga(s);n.url=o}return t||(e.images[this.uuid]=n),n}}function Ga(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Gg.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(qe("Texture: Unable to serialize Texture."),{})}let $g=0;const Wa=new X;class un extends Zi{constructor(e=un.DEFAULT_IMAGE,t=un.DEFAULT_MAPPING,n=li,s=li,o=sn,c=$i,h=Fn,f=vn,d=un.DEFAULT_ANISOTROPY,p=Ei){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:$g++}),this.uuid=Jr(),this.name="",this.source=new Ll(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=o,this.minFilter=c,this.anisotropy=d,this.format=h,this.internalFormat=null,this.type=f,this.offset=new Qe(0,0),this.repeat=new Qe(1,1),this.center=new Qe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new rt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=p,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Wa).x}get height(){return this.source.getSize(Wa).y}get depth(){return this.source.getSize(Wa).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const n=e[t];if(n===void 0){qe(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){qe(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==hh)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Uo:e.x=e.x-Math.floor(e.x);break;case li:e.x=e.x<0?0:1;break;case No:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Uo:e.y=e.y-Math.floor(e.y);break;case li:e.y=e.y<0?0:1;break;case No:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}un.DEFAULT_IMAGE=null;un.DEFAULT_MAPPING=hh;un.DEFAULT_ANISOTROPY=1;class Bt{constructor(e=0,t=0,n=0,s=1){Bt.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,o=this.w,c=e.elements;return this.x=c[0]*t+c[4]*n+c[8]*s+c[12]*o,this.y=c[1]*t+c[5]*n+c[9]*s+c[13]*o,this.z=c[2]*t+c[6]*n+c[10]*s+c[14]*o,this.w=c[3]*t+c[7]*n+c[11]*s+c[15]*o,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,o;const f=e.elements,d=f[0],p=f[4],g=f[8],_=f[1],x=f[5],E=f[9],T=f[2],S=f[6],y=f[10];if(Math.abs(p-_)<.01&&Math.abs(g-T)<.01&&Math.abs(E-S)<.01){if(Math.abs(p+_)<.1&&Math.abs(g+T)<.1&&Math.abs(E+S)<.1&&Math.abs(d+x+y-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const F=(d+1)/2,I=(x+1)/2,z=(y+1)/2,P=(p+_)/4,V=(g+T)/4,C=(E+S)/4;return F>I&&F>z?F<.01?(n=0,s=.707106781,o=.707106781):(n=Math.sqrt(F),s=P/n,o=V/n):I>z?I<.01?(n=.707106781,s=0,o=.707106781):(s=Math.sqrt(I),n=P/s,o=C/s):z<.01?(n=.707106781,s=.707106781,o=0):(o=Math.sqrt(z),n=V/o,s=C/o),this.set(n,s,o,t),this}let D=Math.sqrt((S-E)*(S-E)+(g-T)*(g-T)+(_-p)*(_-p));return Math.abs(D)<.001&&(D=1),this.x=(S-E)/D,this.y=(g-T)/D,this.z=(_-p)/D,this.w=Math.acos((d+x+y-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=ht(this.x,e.x,t.x),this.y=ht(this.y,e.y,t.y),this.z=ht(this.z,e.z,t.z),this.w=ht(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=ht(this.x,e,t),this.y=ht(this.y,e,t),this.z=ht(this.z,e,t),this.w=ht(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(ht(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Xg extends Zi{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:sn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Bt(0,0,e,t),this.scissorTest=!1,this.viewport=new Bt(0,0,e,t),this.textures=[];const s={width:e,height:t,depth:n.depth},o=new un(s),c=n.count;for(let h=0;h<c;h++)this.textures[h]=o.clone(),this.textures[h].isRenderTargetTexture=!0,this.textures[h].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){const t={minFilter:sn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,o=this.textures.length;s<o;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const s=Object.assign({},e.textures[t].image);this.textures[t].source=new Ll(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class jn extends Xg{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class Sh extends un{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=en,this.minFilter=en,this.wrapR=li,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class jg extends un{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=en,this.minFilter=en,this.wrapR=li,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Ot{constructor(e,t,n,s,o,c,h,f,d,p,g,_,x,E,T,S){Ot.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,o,c,h,f,d,p,g,_,x,E,T,S)}set(e,t,n,s,o,c,h,f,d,p,g,_,x,E,T,S){const y=this.elements;return y[0]=e,y[4]=t,y[8]=n,y[12]=s,y[1]=o,y[5]=c,y[9]=h,y[13]=f,y[2]=d,y[6]=p,y[10]=g,y[14]=_,y[3]=x,y[7]=E,y[11]=T,y[15]=S,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ot().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinant()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinant()===0)return this.identity();const t=this.elements,n=e.elements,s=1/nr.setFromMatrixColumn(e,0).length(),o=1/nr.setFromMatrixColumn(e,1).length(),c=1/nr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*o,t[5]=n[5]*o,t[6]=n[6]*o,t[7]=0,t[8]=n[8]*c,t[9]=n[9]*c,t[10]=n[10]*c,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,s=e.y,o=e.z,c=Math.cos(n),h=Math.sin(n),f=Math.cos(s),d=Math.sin(s),p=Math.cos(o),g=Math.sin(o);if(e.order==="XYZ"){const _=c*p,x=c*g,E=h*p,T=h*g;t[0]=f*p,t[4]=-f*g,t[8]=d,t[1]=x+E*d,t[5]=_-T*d,t[9]=-h*f,t[2]=T-_*d,t[6]=E+x*d,t[10]=c*f}else if(e.order==="YXZ"){const _=f*p,x=f*g,E=d*p,T=d*g;t[0]=_+T*h,t[4]=E*h-x,t[8]=c*d,t[1]=c*g,t[5]=c*p,t[9]=-h,t[2]=x*h-E,t[6]=T+_*h,t[10]=c*f}else if(e.order==="ZXY"){const _=f*p,x=f*g,E=d*p,T=d*g;t[0]=_-T*h,t[4]=-c*g,t[8]=E+x*h,t[1]=x+E*h,t[5]=c*p,t[9]=T-_*h,t[2]=-c*d,t[6]=h,t[10]=c*f}else if(e.order==="ZYX"){const _=c*p,x=c*g,E=h*p,T=h*g;t[0]=f*p,t[4]=E*d-x,t[8]=_*d+T,t[1]=f*g,t[5]=T*d+_,t[9]=x*d-E,t[2]=-d,t[6]=h*f,t[10]=c*f}else if(e.order==="YZX"){const _=c*f,x=c*d,E=h*f,T=h*d;t[0]=f*p,t[4]=T-_*g,t[8]=E*g+x,t[1]=g,t[5]=c*p,t[9]=-h*p,t[2]=-d*p,t[6]=x*g+E,t[10]=_-T*g}else if(e.order==="XZY"){const _=c*f,x=c*d,E=h*f,T=h*d;t[0]=f*p,t[4]=-g,t[8]=d*p,t[1]=_*g+T,t[5]=c*p,t[9]=x*g-E,t[2]=E*g-x,t[6]=h*p,t[10]=T*g+_}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(qg,e,Yg)}lookAt(e,t,n){const s=this.elements;return _n.subVectors(e,t),_n.lengthSq()===0&&(_n.z=1),_n.normalize(),_i.crossVectors(n,_n),_i.lengthSq()===0&&(Math.abs(n.z)===1?_n.x+=1e-4:_n.z+=1e-4,_n.normalize(),_i.crossVectors(n,_n)),_i.normalize(),Ms.crossVectors(_n,_i),s[0]=_i.x,s[4]=Ms.x,s[8]=_n.x,s[1]=_i.y,s[5]=Ms.y,s[9]=_n.y,s[2]=_i.z,s[6]=Ms.z,s[10]=_n.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,o=this.elements,c=n[0],h=n[4],f=n[8],d=n[12],p=n[1],g=n[5],_=n[9],x=n[13],E=n[2],T=n[6],S=n[10],y=n[14],D=n[3],F=n[7],I=n[11],z=n[15],P=s[0],V=s[4],C=s[8],L=s[12],O=s[1],B=s[5],Y=s[9],ee=s[13],K=s[2],ne=s[6],Z=s[10],ie=s[14],pe=s[3],ve=s[7],De=s[11],Ne=s[15];return o[0]=c*P+h*O+f*K+d*pe,o[4]=c*V+h*B+f*ne+d*ve,o[8]=c*C+h*Y+f*Z+d*De,o[12]=c*L+h*ee+f*ie+d*Ne,o[1]=p*P+g*O+_*K+x*pe,o[5]=p*V+g*B+_*ne+x*ve,o[9]=p*C+g*Y+_*Z+x*De,o[13]=p*L+g*ee+_*ie+x*Ne,o[2]=E*P+T*O+S*K+y*pe,o[6]=E*V+T*B+S*ne+y*ve,o[10]=E*C+T*Y+S*Z+y*De,o[14]=E*L+T*ee+S*ie+y*Ne,o[3]=D*P+F*O+I*K+z*pe,o[7]=D*V+F*B+I*ne+z*ve,o[11]=D*C+F*Y+I*Z+z*De,o[15]=D*L+F*ee+I*ie+z*Ne,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],s=e[8],o=e[12],c=e[1],h=e[5],f=e[9],d=e[13],p=e[2],g=e[6],_=e[10],x=e[14],E=e[3],T=e[7],S=e[11],y=e[15],D=f*x-d*_,F=h*x-d*g,I=h*_-f*g,z=c*x-d*p,P=c*_-f*p,V=c*g-h*p;return t*(T*D-S*F+y*I)-n*(E*D-S*z+y*P)+s*(E*F-T*z+y*V)-o*(E*I-T*P+S*V)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],o=e[3],c=e[4],h=e[5],f=e[6],d=e[7],p=e[8],g=e[9],_=e[10],x=e[11],E=e[12],T=e[13],S=e[14],y=e[15],D=t*h-n*c,F=t*f-s*c,I=t*d-o*c,z=n*f-s*h,P=n*d-o*h,V=s*d-o*f,C=p*T-g*E,L=p*S-_*E,O=p*y-x*E,B=g*S-_*T,Y=g*y-x*T,ee=_*y-x*S,K=D*ee-F*Y+I*B+z*O-P*L+V*C;if(K===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const ne=1/K;return e[0]=(h*ee-f*Y+d*B)*ne,e[1]=(s*Y-n*ee-o*B)*ne,e[2]=(T*V-S*P+y*z)*ne,e[3]=(_*P-g*V-x*z)*ne,e[4]=(f*O-c*ee-d*L)*ne,e[5]=(t*ee-s*O+o*L)*ne,e[6]=(S*I-E*V-y*F)*ne,e[7]=(p*V-_*I+x*F)*ne,e[8]=(c*Y-h*O+d*C)*ne,e[9]=(n*O-t*Y-o*C)*ne,e[10]=(E*P-T*I+y*D)*ne,e[11]=(g*I-p*P-x*D)*ne,e[12]=(h*L-c*B-f*C)*ne,e[13]=(t*B-n*L+s*C)*ne,e[14]=(T*F-E*z-S*D)*ne,e[15]=(p*z-g*F+_*D)*ne,this}scale(e){const t=this.elements,n=e.x,s=e.y,o=e.z;return t[0]*=n,t[4]*=s,t[8]*=o,t[1]*=n,t[5]*=s,t[9]*=o,t[2]*=n,t[6]*=s,t[10]*=o,t[3]*=n,t[7]*=s,t[11]*=o,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),s=Math.sin(t),o=1-n,c=e.x,h=e.y,f=e.z,d=o*c,p=o*h;return this.set(d*c+n,d*h-s*f,d*f+s*h,0,d*h+s*f,p*h+n,p*f-s*c,0,d*f-s*h,p*f+s*c,o*f*f+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,o,c){return this.set(1,n,o,0,e,1,c,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){const s=this.elements,o=t._x,c=t._y,h=t._z,f=t._w,d=o+o,p=c+c,g=h+h,_=o*d,x=o*p,E=o*g,T=c*p,S=c*g,y=h*g,D=f*d,F=f*p,I=f*g,z=n.x,P=n.y,V=n.z;return s[0]=(1-(T+y))*z,s[1]=(x+I)*z,s[2]=(E-F)*z,s[3]=0,s[4]=(x-I)*P,s[5]=(1-(_+y))*P,s[6]=(S+D)*P,s[7]=0,s[8]=(E+F)*V,s[9]=(S-D)*V,s[10]=(1-(_+T))*V,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){const s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];const o=this.determinant();if(o===0)return n.set(1,1,1),t.identity(),this;let c=nr.set(s[0],s[1],s[2]).length();const h=nr.set(s[4],s[5],s[6]).length(),f=nr.set(s[8],s[9],s[10]).length();o<0&&(c=-c),Rn.copy(this);const d=1/c,p=1/h,g=1/f;return Rn.elements[0]*=d,Rn.elements[1]*=d,Rn.elements[2]*=d,Rn.elements[4]*=p,Rn.elements[5]*=p,Rn.elements[6]*=p,Rn.elements[8]*=g,Rn.elements[9]*=g,Rn.elements[10]*=g,t.setFromRotationMatrix(Rn),n.x=c,n.y=h,n.z=f,this}makePerspective(e,t,n,s,o,c,h=$n,f=!1){const d=this.elements,p=2*o/(t-e),g=2*o/(n-s),_=(t+e)/(t-e),x=(n+s)/(n-s);let E,T;if(f)E=o/(c-o),T=c*o/(c-o);else if(h===$n)E=-(c+o)/(c-o),T=-2*c*o/(c-o);else if(h===qr)E=-c/(c-o),T=-c*o/(c-o);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+h);return d[0]=p,d[4]=0,d[8]=_,d[12]=0,d[1]=0,d[5]=g,d[9]=x,d[13]=0,d[2]=0,d[6]=0,d[10]=E,d[14]=T,d[3]=0,d[7]=0,d[11]=-1,d[15]=0,this}makeOrthographic(e,t,n,s,o,c,h=$n,f=!1){const d=this.elements,p=2/(t-e),g=2/(n-s),_=-(t+e)/(t-e),x=-(n+s)/(n-s);let E,T;if(f)E=1/(c-o),T=c/(c-o);else if(h===$n)E=-2/(c-o),T=-(c+o)/(c-o);else if(h===qr)E=-1/(c-o),T=-o/(c-o);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+h);return d[0]=p,d[4]=0,d[8]=0,d[12]=_,d[1]=0,d[5]=g,d[9]=0,d[13]=x,d[2]=0,d[6]=0,d[10]=E,d[14]=T,d[3]=0,d[7]=0,d[11]=0,d[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const nr=new X,Rn=new Ot,qg=new X(0,0,0),Yg=new X(1,1,1),_i=new X,Ms=new X,_n=new X,qc=new Ot,Yc=new In;class Yn{constructor(e=0,t=0,n=0,s=Yn.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const s=e.elements,o=s[0],c=s[4],h=s[8],f=s[1],d=s[5],p=s[9],g=s[2],_=s[6],x=s[10];switch(t){case"XYZ":this._y=Math.asin(ht(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(-p,x),this._z=Math.atan2(-c,o)):(this._x=Math.atan2(_,d),this._z=0);break;case"YXZ":this._x=Math.asin(-ht(p,-1,1)),Math.abs(p)<.9999999?(this._y=Math.atan2(h,x),this._z=Math.atan2(f,d)):(this._y=Math.atan2(-g,o),this._z=0);break;case"ZXY":this._x=Math.asin(ht(_,-1,1)),Math.abs(_)<.9999999?(this._y=Math.atan2(-g,x),this._z=Math.atan2(-c,d)):(this._y=0,this._z=Math.atan2(f,o));break;case"ZYX":this._y=Math.asin(-ht(g,-1,1)),Math.abs(g)<.9999999?(this._x=Math.atan2(_,x),this._z=Math.atan2(f,o)):(this._x=0,this._z=Math.atan2(-c,d));break;case"YZX":this._z=Math.asin(ht(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(-p,d),this._y=Math.atan2(-g,o)):(this._x=0,this._y=Math.atan2(h,x));break;case"XZY":this._z=Math.asin(-ht(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(_,d),this._y=Math.atan2(h,o)):(this._x=Math.atan2(-p,x),this._y=0);break;default:qe("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return qc.makeRotationFromQuaternion(e),this.setFromRotationMatrix(qc,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Yc.setFromEuler(this),this.setFromQuaternion(Yc,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Yn.DEFAULT_ORDER="XYZ";class Fl{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let Kg=0;const Kc=new X,ir=new In,Qn=new Ot,bs=new X,Ur=new X,Zg=new X,Jg=new In,Zc=new X(1,0,0),Jc=new X(0,1,0),Qc=new X(0,0,1),eu={type:"added"},Qg={type:"removed"},rr={type:"childadded",child:null},$a={type:"childremoved",child:null};class jt extends Zi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Kg++}),this.uuid=Jr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=jt.DEFAULT_UP.clone();const e=new X,t=new Yn,n=new In,s=new X(1,1,1);function o(){n.setFromEuler(t,!1)}function c(){t.setFromQuaternion(n,void 0,!1)}t._onChange(o),n._onChange(c),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Ot},normalMatrix:{value:new rt}}),this.matrix=new Ot,this.matrixWorld=new Ot,this.matrixAutoUpdate=jt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=jt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Fl,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ir.setFromAxisAngle(e,t),this.quaternion.multiply(ir),this}rotateOnWorldAxis(e,t){return ir.setFromAxisAngle(e,t),this.quaternion.premultiply(ir),this}rotateX(e){return this.rotateOnAxis(Zc,e)}rotateY(e){return this.rotateOnAxis(Jc,e)}rotateZ(e){return this.rotateOnAxis(Qc,e)}translateOnAxis(e,t){return Kc.copy(e).applyQuaternion(this.quaternion),this.position.add(Kc.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Zc,e)}translateY(e){return this.translateOnAxis(Jc,e)}translateZ(e){return this.translateOnAxis(Qc,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Qn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?bs.copy(e):bs.set(e,t,n);const s=this.parent;this.updateWorldMatrix(!0,!1),Ur.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Qn.lookAt(Ur,bs,this.up):Qn.lookAt(bs,Ur,this.up),this.quaternion.setFromRotationMatrix(Qn),s&&(Qn.extractRotation(s.matrixWorld),ir.setFromRotationMatrix(Qn),this.quaternion.premultiply(ir.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(yt("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(eu),rr.child=e,this.dispatchEvent(rr),rr.child=null):yt("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Qg),$a.child=e,this.dispatchEvent($a),$a.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Qn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Qn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Qn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(eu),rr.child=e,this.dispatchEvent(rr),rr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){const c=this.children[n].getObjectByProperty(e,t);if(c!==void 0)return c}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const s=this.children;for(let o=0,c=s.length;o<c;o++)s[o].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ur,e,Zg),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ur,Jg,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const t=e.x,n=e.y,s=e.z,o=this.matrix.elements;o[12]+=t-o[0]*t-o[4]*n-o[8]*s,o[13]+=n-o[1]*t-o[5]*n-o[9]*s,o[14]+=s-o[2]*t-o[6]*n-o[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const s=this.children;for(let o=0,c=s.length;o<c;o++)s[o].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),this.static!==!1&&(s.static=this.static),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(h=>({...h,boundingBox:h.boundingBox?h.boundingBox.toJSON():void 0,boundingSphere:h.boundingSphere?h.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(h=>({...h})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function o(h,f){return h[f.uuid]===void 0&&(h[f.uuid]=f.toJSON(e)),f.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=o(e.geometries,this.geometry);const h=this.geometry.parameters;if(h!==void 0&&h.shapes!==void 0){const f=h.shapes;if(Array.isArray(f))for(let d=0,p=f.length;d<p;d++){const g=f[d];o(e.shapes,g)}else o(e.shapes,f)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(o(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const h=[];for(let f=0,d=this.material.length;f<d;f++)h.push(o(e.materials,this.material[f]));s.material=h}else s.material=o(e.materials,this.material);if(this.children.length>0){s.children=[];for(let h=0;h<this.children.length;h++)s.children.push(this.children[h].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let h=0;h<this.animations.length;h++){const f=this.animations[h];s.animations.push(o(e.animations,f))}}if(t){const h=c(e.geometries),f=c(e.materials),d=c(e.textures),p=c(e.images),g=c(e.shapes),_=c(e.skeletons),x=c(e.animations),E=c(e.nodes);h.length>0&&(n.geometries=h),f.length>0&&(n.materials=f),d.length>0&&(n.textures=d),p.length>0&&(n.images=p),g.length>0&&(n.shapes=g),_.length>0&&(n.skeletons=_),x.length>0&&(n.animations=x),E.length>0&&(n.nodes=E)}return n.object=s,n;function c(h){const f=[];for(const d in h){const p=h[d];delete p.metadata,f.push(p)}return f}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),e.pivot!==null&&(this.pivot=e.pivot.clone()),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const s=e.children[n];this.add(s.clone())}return this}}jt.DEFAULT_UP=new X(0,1,0);jt.DEFAULT_MATRIX_AUTO_UPDATE=!0;jt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class ws extends jt{constructor(){super(),this.isGroup=!0,this.type="Group"}}const ev={type:"move"};class Xa{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ws,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ws,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new X,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new X),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ws,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new X,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new X),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,o=null,c=null;const h=this._targetRay,f=this._grip,d=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(d&&e.hand){c=!0;for(const T of e.hand.values()){const S=t.getJointPose(T,n),y=this._getHandJoint(d,T);S!==null&&(y.matrix.fromArray(S.transform.matrix),y.matrix.decompose(y.position,y.rotation,y.scale),y.matrixWorldNeedsUpdate=!0,y.jointRadius=S.radius),y.visible=S!==null}const p=d.joints["index-finger-tip"],g=d.joints["thumb-tip"],_=p.position.distanceTo(g.position),x=.02,E=.005;d.inputState.pinching&&_>x+E?(d.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!d.inputState.pinching&&_<=x-E&&(d.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else f!==null&&e.gripSpace&&(o=t.getPose(e.gripSpace,n),o!==null&&(f.matrix.fromArray(o.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,o.linearVelocity?(f.hasLinearVelocity=!0,f.linearVelocity.copy(o.linearVelocity)):f.hasLinearVelocity=!1,o.angularVelocity?(f.hasAngularVelocity=!0,f.angularVelocity.copy(o.angularVelocity)):f.hasAngularVelocity=!1));h!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&o!==null&&(s=o),s!==null&&(h.matrix.fromArray(s.transform.matrix),h.matrix.decompose(h.position,h.rotation,h.scale),h.matrixWorldNeedsUpdate=!0,s.linearVelocity?(h.hasLinearVelocity=!0,h.linearVelocity.copy(s.linearVelocity)):h.hasLinearVelocity=!1,s.angularVelocity?(h.hasAngularVelocity=!0,h.angularVelocity.copy(s.angularVelocity)):h.hasAngularVelocity=!1,this.dispatchEvent(ev)))}return h!==null&&(h.visible=s!==null),f!==null&&(f.visible=o!==null),d!==null&&(d.visible=c!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new ws;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}const Eh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},gi={h:0,s:0,l:0},Ts={h:0,s:0,l:0};function ja(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class lt{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=cn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,St.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=St.workingColorSpace){return this.r=e,this.g=t,this.b=n,St.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=St.workingColorSpace){if(e=zg(e,1),t=ht(t,0,1),n=ht(n,0,1),t===0)this.r=this.g=this.b=n;else{const o=n<=.5?n*(1+t):n+t-n*t,c=2*n-o;this.r=ja(c,o,e+1/3),this.g=ja(c,o,e),this.b=ja(c,o,e-1/3)}return St.colorSpaceToWorking(this,s),this}setStyle(e,t=cn){function n(o){o!==void 0&&parseFloat(o)<1&&qe("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let o;const c=s[1],h=s[2];switch(c){case"rgb":case"rgba":if(o=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(h))return n(o[4]),this.setRGB(Math.min(255,parseInt(o[1],10))/255,Math.min(255,parseInt(o[2],10))/255,Math.min(255,parseInt(o[3],10))/255,t);if(o=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(h))return n(o[4]),this.setRGB(Math.min(100,parseInt(o[1],10))/100,Math.min(100,parseInt(o[2],10))/100,Math.min(100,parseInt(o[3],10))/100,t);break;case"hsl":case"hsla":if(o=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(h))return n(o[4]),this.setHSL(parseFloat(o[1])/360,parseFloat(o[2])/100,parseFloat(o[3])/100,t);break;default:qe("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const o=s[1],c=o.length;if(c===3)return this.setRGB(parseInt(o.charAt(0),16)/15,parseInt(o.charAt(1),16)/15,parseInt(o.charAt(2),16)/15,t);if(c===6)return this.setHex(parseInt(o,16),t);qe("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=cn){const n=Eh[e.toLowerCase()];return n!==void 0?this.setHex(n,t):qe("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ui(e.r),this.g=ui(e.g),this.b=ui(e.b),this}copyLinearToSRGB(e){return this.r=vr(e.r),this.g=vr(e.g),this.b=vr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=cn){return St.workingToColorSpace(rn.copy(this),e),Math.round(ht(rn.r*255,0,255))*65536+Math.round(ht(rn.g*255,0,255))*256+Math.round(ht(rn.b*255,0,255))}getHexString(e=cn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=St.workingColorSpace){St.workingToColorSpace(rn.copy(this),t);const n=rn.r,s=rn.g,o=rn.b,c=Math.max(n,s,o),h=Math.min(n,s,o);let f,d;const p=(h+c)/2;if(h===c)f=0,d=0;else{const g=c-h;switch(d=p<=.5?g/(c+h):g/(2-c-h),c){case n:f=(s-o)/g+(s<o?6:0);break;case s:f=(o-n)/g+2;break;case o:f=(n-s)/g+4;break}f/=6}return e.h=f,e.s=d,e.l=p,e}getRGB(e,t=St.workingColorSpace){return St.workingToColorSpace(rn.copy(this),t),e.r=rn.r,e.g=rn.g,e.b=rn.b,e}getStyle(e=cn){St.workingToColorSpace(rn.copy(this),e);const t=rn.r,n=rn.g,s=rn.b;return e!==cn?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(gi),this.setHSL(gi.h+e,gi.s+t,gi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(gi),e.getHSL(Ts);const n=za(gi.h,Ts.h,t),s=za(gi.s,Ts.s,t),o=za(gi.l,Ts.l,t);return this.setHSL(n,s,o),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,s=this.b,o=e.elements;return this.r=o[0]*t+o[3]*n+o[6]*s,this.g=o[1]*t+o[4]*n+o[7]*s,this.b=o[2]*t+o[5]*n+o[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const rn=new lt;lt.NAMES=Eh;class Il{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new lt(e),this.near=t,this.far=n}clone(){return new Il(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class tv extends jt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Yn,this.environmentIntensity=1,this.environmentRotation=new Yn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}const Pn=new X,ei=new X,qa=new X,ti=new X,sr=new X,ar=new X,tu=new X,Ya=new X,Ka=new X,Za=new X,Ja=new Bt,Qa=new Bt,eo=new Bt;class Ln{constructor(e=new X,t=new X,n=new X){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Pn.subVectors(e,t),s.cross(Pn);const o=s.lengthSq();return o>0?s.multiplyScalar(1/Math.sqrt(o)):s.set(0,0,0)}static getBarycoord(e,t,n,s,o){Pn.subVectors(s,t),ei.subVectors(n,t),qa.subVectors(e,t);const c=Pn.dot(Pn),h=Pn.dot(ei),f=Pn.dot(qa),d=ei.dot(ei),p=ei.dot(qa),g=c*d-h*h;if(g===0)return o.set(0,0,0),null;const _=1/g,x=(d*f-h*p)*_,E=(c*p-h*f)*_;return o.set(1-x-E,E,x)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,ti)===null?!1:ti.x>=0&&ti.y>=0&&ti.x+ti.y<=1}static getInterpolation(e,t,n,s,o,c,h,f){return this.getBarycoord(e,t,n,s,ti)===null?(f.x=0,f.y=0,"z"in f&&(f.z=0),"w"in f&&(f.w=0),null):(f.setScalar(0),f.addScaledVector(o,ti.x),f.addScaledVector(c,ti.y),f.addScaledVector(h,ti.z),f)}static getInterpolatedAttribute(e,t,n,s,o,c){return Ja.setScalar(0),Qa.setScalar(0),eo.setScalar(0),Ja.fromBufferAttribute(e,t),Qa.fromBufferAttribute(e,n),eo.fromBufferAttribute(e,s),c.setScalar(0),c.addScaledVector(Ja,o.x),c.addScaledVector(Qa,o.y),c.addScaledVector(eo,o.z),c}static isFrontFacing(e,t,n,s){return Pn.subVectors(n,t),ei.subVectors(e,t),Pn.cross(ei).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Pn.subVectors(this.c,this.b),ei.subVectors(this.a,this.b),Pn.cross(ei).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return Ln.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return Ln.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,o){return Ln.getInterpolation(e,this.a,this.b,this.c,t,n,s,o)}containsPoint(e){return Ln.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Ln.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,s=this.b,o=this.c;let c,h;sr.subVectors(s,n),ar.subVectors(o,n),Ya.subVectors(e,n);const f=sr.dot(Ya),d=ar.dot(Ya);if(f<=0&&d<=0)return t.copy(n);Ka.subVectors(e,s);const p=sr.dot(Ka),g=ar.dot(Ka);if(p>=0&&g<=p)return t.copy(s);const _=f*g-p*d;if(_<=0&&f>=0&&p<=0)return c=f/(f-p),t.copy(n).addScaledVector(sr,c);Za.subVectors(e,o);const x=sr.dot(Za),E=ar.dot(Za);if(E>=0&&x<=E)return t.copy(o);const T=x*d-f*E;if(T<=0&&d>=0&&E<=0)return h=d/(d-E),t.copy(n).addScaledVector(ar,h);const S=p*E-x*g;if(S<=0&&g-p>=0&&x-E>=0)return tu.subVectors(o,s),h=(g-p)/(g-p+(x-E)),t.copy(s).addScaledVector(tu,h);const y=1/(S+T+_);return c=T*y,h=_*y,t.copy(n).addScaledVector(sr,c).addScaledVector(ar,h)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class Qr{constructor(e=new X(1/0,1/0,1/0),t=new X(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Dn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Dn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=Dn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const o=n.getAttribute("position");if(t===!0&&o!==void 0&&e.isInstancedMesh!==!0)for(let c=0,h=o.count;c<h;c++)e.isMesh===!0?e.getVertexPosition(c,Dn):Dn.fromBufferAttribute(o,c),Dn.applyMatrix4(e.matrixWorld),this.expandByPoint(Dn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),As.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),As.copy(n.boundingBox)),As.applyMatrix4(e.matrixWorld),this.union(As)}const s=e.children;for(let o=0,c=s.length;o<c;o++)this.expandByObject(s[o],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Dn),Dn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Nr),Cs.subVectors(this.max,Nr),or.subVectors(e.a,Nr),lr.subVectors(e.b,Nr),cr.subVectors(e.c,Nr),vi.subVectors(lr,or),xi.subVectors(cr,lr),Ni.subVectors(or,cr);let t=[0,-vi.z,vi.y,0,-xi.z,xi.y,0,-Ni.z,Ni.y,vi.z,0,-vi.x,xi.z,0,-xi.x,Ni.z,0,-Ni.x,-vi.y,vi.x,0,-xi.y,xi.x,0,-Ni.y,Ni.x,0];return!to(t,or,lr,cr,Cs)||(t=[1,0,0,0,1,0,0,0,1],!to(t,or,lr,cr,Cs))?!1:(Rs.crossVectors(vi,xi),t=[Rs.x,Rs.y,Rs.z],to(t,or,lr,cr,Cs))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Dn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Dn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ni[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ni[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ni[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ni[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ni[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ni[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ni[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ni[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ni),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const ni=[new X,new X,new X,new X,new X,new X,new X,new X],Dn=new X,As=new Qr,or=new X,lr=new X,cr=new X,vi=new X,xi=new X,Ni=new X,Nr=new X,Cs=new X,Rs=new X,Oi=new X;function to(i,e,t,n,s){for(let o=0,c=i.length-3;o<=c;o+=3){Oi.fromArray(i,o);const h=s.x*Math.abs(Oi.x)+s.y*Math.abs(Oi.y)+s.z*Math.abs(Oi.z),f=e.dot(Oi),d=t.dot(Oi),p=n.dot(Oi);if(Math.max(-Math.max(f,d,p),Math.min(f,d,p))>h)return!1}return!0}const Ht=new X,Ps=new Qe;let nv=0;class xn{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:nv++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Vc,this.updateRanges=[],this.gpuType=Wn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,o=this.itemSize;s<o;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Ps.fromBufferAttribute(this,t),Ps.applyMatrix3(e),this.setXY(t,Ps.x,Ps.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Ht.fromBufferAttribute(this,t),Ht.applyMatrix3(e),this.setXYZ(t,Ht.x,Ht.y,Ht.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Ht.fromBufferAttribute(this,t),Ht.applyMatrix4(e),this.setXYZ(t,Ht.x,Ht.y,Ht.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Ht.fromBufferAttribute(this,t),Ht.applyNormalMatrix(e),this.setXYZ(t,Ht.x,Ht.y,Ht.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Ht.fromBufferAttribute(this,t),Ht.transformDirection(e),this.setXYZ(t,Ht.x,Ht.y,Ht.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Ir(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=dn(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Ir(t,this.array)),t}setX(e,t){return this.normalized&&(t=dn(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Ir(t,this.array)),t}setY(e,t){return this.normalized&&(t=dn(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Ir(t,this.array)),t}setZ(e,t){return this.normalized&&(t=dn(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Ir(t,this.array)),t}setW(e,t){return this.normalized&&(t=dn(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=dn(t,this.array),n=dn(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=dn(t,this.array),n=dn(n,this.array),s=dn(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,o){return e*=this.itemSize,this.normalized&&(t=dn(t,this.array),n=dn(n,this.array),s=dn(s,this.array),o=dn(o,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=o,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Vc&&(e.usage=this.usage),e}}class Mh extends xn{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class bh extends xn{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class qt extends xn{constructor(e,t,n){super(new Float32Array(e),t,n)}}const iv=new Qr,Or=new X,no=new X;class fa{constructor(e=new X,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):iv.setFromPoints(e).getCenter(n);let s=0;for(let o=0,c=e.length;o<c;o++)s=Math.max(s,n.distanceToSquared(e[o]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Or.subVectors(e,this.center);const t=Or.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Or,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(no.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Or.copy(e.center).add(no)),this.expandByPoint(Or.copy(e.center).sub(no))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let rv=0;const bn=new Ot,io=new jt,ur=new X,gn=new Qr,kr=new Qr,Jt=new X;class hn extends Zi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:rv++}),this.uuid=Jr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Ng(e)?bh:Mh)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const o=new rt().getNormalMatrix(e);n.applyNormalMatrix(o),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return bn.makeRotationFromQuaternion(e),this.applyMatrix4(bn),this}rotateX(e){return bn.makeRotationX(e),this.applyMatrix4(bn),this}rotateY(e){return bn.makeRotationY(e),this.applyMatrix4(bn),this}rotateZ(e){return bn.makeRotationZ(e),this.applyMatrix4(bn),this}translate(e,t,n){return bn.makeTranslation(e,t,n),this.applyMatrix4(bn),this}scale(e,t,n){return bn.makeScale(e,t,n),this.applyMatrix4(bn),this}lookAt(e){return io.lookAt(e),io.updateMatrix(),this.applyMatrix4(io.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ur).negate(),this.translate(ur.x,ur.y,ur.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let s=0,o=e.length;s<o;s++){const c=e[s];n.push(c.x,c.y,c.z||0)}this.setAttribute("position",new qt(n,3))}else{const n=Math.min(e.length,t.count);for(let s=0;s<n;s++){const o=e[s];t.setXYZ(s,o.x,o.y,o.z||0)}e.length>t.count&&qe("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Qr);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){yt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new X(-1/0,-1/0,-1/0),new X(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){const o=t[n];gn.setFromBufferAttribute(o),this.morphTargetsRelative?(Jt.addVectors(this.boundingBox.min,gn.min),this.boundingBox.expandByPoint(Jt),Jt.addVectors(this.boundingBox.max,gn.max),this.boundingBox.expandByPoint(Jt)):(this.boundingBox.expandByPoint(gn.min),this.boundingBox.expandByPoint(gn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&yt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new fa);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){yt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new X,1/0);return}if(e){const n=this.boundingSphere.center;if(gn.setFromBufferAttribute(e),t)for(let o=0,c=t.length;o<c;o++){const h=t[o];kr.setFromBufferAttribute(h),this.morphTargetsRelative?(Jt.addVectors(gn.min,kr.min),gn.expandByPoint(Jt),Jt.addVectors(gn.max,kr.max),gn.expandByPoint(Jt)):(gn.expandByPoint(kr.min),gn.expandByPoint(kr.max))}gn.getCenter(n);let s=0;for(let o=0,c=e.count;o<c;o++)Jt.fromBufferAttribute(e,o),s=Math.max(s,n.distanceToSquared(Jt));if(t)for(let o=0,c=t.length;o<c;o++){const h=t[o],f=this.morphTargetsRelative;for(let d=0,p=h.count;d<p;d++)Jt.fromBufferAttribute(h,d),f&&(ur.fromBufferAttribute(e,d),Jt.add(ur)),s=Math.max(s,n.distanceToSquared(Jt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&yt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){yt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,s=t.normal,o=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new xn(new Float32Array(4*n.count),4));const c=this.getAttribute("tangent"),h=[],f=[];for(let C=0;C<n.count;C++)h[C]=new X,f[C]=new X;const d=new X,p=new X,g=new X,_=new Qe,x=new Qe,E=new Qe,T=new X,S=new X;function y(C,L,O){d.fromBufferAttribute(n,C),p.fromBufferAttribute(n,L),g.fromBufferAttribute(n,O),_.fromBufferAttribute(o,C),x.fromBufferAttribute(o,L),E.fromBufferAttribute(o,O),p.sub(d),g.sub(d),x.sub(_),E.sub(_);const B=1/(x.x*E.y-E.x*x.y);isFinite(B)&&(T.copy(p).multiplyScalar(E.y).addScaledVector(g,-x.y).multiplyScalar(B),S.copy(g).multiplyScalar(x.x).addScaledVector(p,-E.x).multiplyScalar(B),h[C].add(T),h[L].add(T),h[O].add(T),f[C].add(S),f[L].add(S),f[O].add(S))}let D=this.groups;D.length===0&&(D=[{start:0,count:e.count}]);for(let C=0,L=D.length;C<L;++C){const O=D[C],B=O.start,Y=O.count;for(let ee=B,K=B+Y;ee<K;ee+=3)y(e.getX(ee+0),e.getX(ee+1),e.getX(ee+2))}const F=new X,I=new X,z=new X,P=new X;function V(C){z.fromBufferAttribute(s,C),P.copy(z);const L=h[C];F.copy(L),F.sub(z.multiplyScalar(z.dot(L))).normalize(),I.crossVectors(P,L);const B=I.dot(f[C])<0?-1:1;c.setXYZW(C,F.x,F.y,F.z,B)}for(let C=0,L=D.length;C<L;++C){const O=D[C],B=O.start,Y=O.count;for(let ee=B,K=B+Y;ee<K;ee+=3)V(e.getX(ee+0)),V(e.getX(ee+1)),V(e.getX(ee+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new xn(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let _=0,x=n.count;_<x;_++)n.setXYZ(_,0,0,0);const s=new X,o=new X,c=new X,h=new X,f=new X,d=new X,p=new X,g=new X;if(e)for(let _=0,x=e.count;_<x;_+=3){const E=e.getX(_+0),T=e.getX(_+1),S=e.getX(_+2);s.fromBufferAttribute(t,E),o.fromBufferAttribute(t,T),c.fromBufferAttribute(t,S),p.subVectors(c,o),g.subVectors(s,o),p.cross(g),h.fromBufferAttribute(n,E),f.fromBufferAttribute(n,T),d.fromBufferAttribute(n,S),h.add(p),f.add(p),d.add(p),n.setXYZ(E,h.x,h.y,h.z),n.setXYZ(T,f.x,f.y,f.z),n.setXYZ(S,d.x,d.y,d.z)}else for(let _=0,x=t.count;_<x;_+=3)s.fromBufferAttribute(t,_+0),o.fromBufferAttribute(t,_+1),c.fromBufferAttribute(t,_+2),p.subVectors(c,o),g.subVectors(s,o),p.cross(g),n.setXYZ(_+0,p.x,p.y,p.z),n.setXYZ(_+1,p.x,p.y,p.z),n.setXYZ(_+2,p.x,p.y,p.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Jt.fromBufferAttribute(e,t),Jt.normalize(),e.setXYZ(t,Jt.x,Jt.y,Jt.z)}toNonIndexed(){function e(h,f){const d=h.array,p=h.itemSize,g=h.normalized,_=new d.constructor(f.length*p);let x=0,E=0;for(let T=0,S=f.length;T<S;T++){h.isInterleavedBufferAttribute?x=f[T]*h.data.stride+h.offset:x=f[T]*p;for(let y=0;y<p;y++)_[E++]=d[x++]}return new xn(_,p,g)}if(this.index===null)return qe("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new hn,n=this.index.array,s=this.attributes;for(const h in s){const f=s[h],d=e(f,n);t.setAttribute(h,d)}const o=this.morphAttributes;for(const h in o){const f=[],d=o[h];for(let p=0,g=d.length;p<g;p++){const _=d[p],x=e(_,n);f.push(x)}t.morphAttributes[h]=f}t.morphTargetsRelative=this.morphTargetsRelative;const c=this.groups;for(let h=0,f=c.length;h<f;h++){const d=c[h];t.addGroup(d.start,d.count,d.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const f=this.parameters;for(const d in f)f[d]!==void 0&&(e[d]=f[d]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const f in n){const d=n[f];e.data.attributes[f]=d.toJSON(e.data)}const s={};let o=!1;for(const f in this.morphAttributes){const d=this.morphAttributes[f],p=[];for(let g=0,_=d.length;g<_;g++){const x=d[g];p.push(x.toJSON(e.data))}p.length>0&&(s[f]=p,o=!0)}o&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const c=this.groups;c.length>0&&(e.data.groups=JSON.parse(JSON.stringify(c)));const h=this.boundingSphere;return h!==null&&(e.data.boundingSphere=h.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone());const s=e.attributes;for(const d in s){const p=s[d];this.setAttribute(d,p.clone(t))}const o=e.morphAttributes;for(const d in o){const p=[],g=o[d];for(let _=0,x=g.length;_<x;_++)p.push(g[_].clone(t));this.morphAttributes[d]=p}this.morphTargetsRelative=e.morphTargetsRelative;const c=e.groups;for(let d=0,p=c.length;d<p;d++){const g=c[d];this.addGroup(g.start,g.count,g.materialIndex)}const h=e.boundingBox;h!==null&&(this.boundingBox=h.clone());const f=e.boundingSphere;return f!==null&&(this.boundingSphere=f.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}let sv=0;class br extends Zi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:sv++}),this.uuid=Jr(),this.name="",this.type="Material",this.blending=gr,this.side=Ci,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=To,this.blendDst=Ao,this.blendEquation=Gi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new lt(0,0,0),this.blendAlpha=0,this.depthFunc=xr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=zc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=er,this.stencilZFail=er,this.stencilZPass=er,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){qe(`Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){qe(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==gr&&(n.blending=this.blending),this.side!==Ci&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==To&&(n.blendSrc=this.blendSrc),this.blendDst!==Ao&&(n.blendDst=this.blendDst),this.blendEquation!==Gi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==xr&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==zc&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==er&&(n.stencilFail=this.stencilFail),this.stencilZFail!==er&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==er&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.allowOverride===!1&&(n.allowOverride=!1),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(o){const c=[];for(const h in o){const f=o[h];delete f.metadata,c.push(f)}return c}if(t){const o=s(e.textures),c=s(e.images);o.length>0&&(n.textures=o),c.length>0&&(n.images=c)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const s=t.length;n=new Array(s);for(let o=0;o!==s;++o)n[o]=t[o].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const ii=new X,ro=new X,Ds=new X,yi=new X,so=new X,Ls=new X,ao=new X;class pa{constructor(e=new X,t=new X(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ii)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=ii.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ii.copy(this.origin).addScaledVector(this.direction,t),ii.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){ro.copy(e).add(t).multiplyScalar(.5),Ds.copy(t).sub(e).normalize(),yi.copy(this.origin).sub(ro);const o=e.distanceTo(t)*.5,c=-this.direction.dot(Ds),h=yi.dot(this.direction),f=-yi.dot(Ds),d=yi.lengthSq(),p=Math.abs(1-c*c);let g,_,x,E;if(p>0)if(g=c*f-h,_=c*h-f,E=o*p,g>=0)if(_>=-E)if(_<=E){const T=1/p;g*=T,_*=T,x=g*(g+c*_+2*h)+_*(c*g+_+2*f)+d}else _=o,g=Math.max(0,-(c*_+h)),x=-g*g+_*(_+2*f)+d;else _=-o,g=Math.max(0,-(c*_+h)),x=-g*g+_*(_+2*f)+d;else _<=-E?(g=Math.max(0,-(-c*o+h)),_=g>0?-o:Math.min(Math.max(-o,-f),o),x=-g*g+_*(_+2*f)+d):_<=E?(g=0,_=Math.min(Math.max(-o,-f),o),x=_*(_+2*f)+d):(g=Math.max(0,-(c*o+h)),_=g>0?o:Math.min(Math.max(-o,-f),o),x=-g*g+_*(_+2*f)+d);else _=c>0?-o:o,g=Math.max(0,-(c*_+h)),x=-g*g+_*(_+2*f)+d;return n&&n.copy(this.origin).addScaledVector(this.direction,g),s&&s.copy(ro).addScaledVector(Ds,_),x}intersectSphere(e,t){ii.subVectors(e.center,this.origin);const n=ii.dot(this.direction),s=ii.dot(ii)-n*n,o=e.radius*e.radius;if(s>o)return null;const c=Math.sqrt(o-s),h=n-c,f=n+c;return f<0?null:h<0?this.at(f,t):this.at(h,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,o,c,h,f;const d=1/this.direction.x,p=1/this.direction.y,g=1/this.direction.z,_=this.origin;return d>=0?(n=(e.min.x-_.x)*d,s=(e.max.x-_.x)*d):(n=(e.max.x-_.x)*d,s=(e.min.x-_.x)*d),p>=0?(o=(e.min.y-_.y)*p,c=(e.max.y-_.y)*p):(o=(e.max.y-_.y)*p,c=(e.min.y-_.y)*p),n>c||o>s||((o>n||isNaN(n))&&(n=o),(c<s||isNaN(s))&&(s=c),g>=0?(h=(e.min.z-_.z)*g,f=(e.max.z-_.z)*g):(h=(e.max.z-_.z)*g,f=(e.min.z-_.z)*g),n>f||h>s)||((h>n||n!==n)&&(n=h),(f<s||s!==s)&&(s=f),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,ii)!==null}intersectTriangle(e,t,n,s,o){so.subVectors(t,e),Ls.subVectors(n,e),ao.crossVectors(so,Ls);let c=this.direction.dot(ao),h;if(c>0){if(s)return null;h=1}else if(c<0)h=-1,c=-c;else return null;yi.subVectors(this.origin,e);const f=h*this.direction.dot(Ls.crossVectors(yi,Ls));if(f<0)return null;const d=h*this.direction.dot(so.cross(yi));if(d<0||f+d>c)return null;const p=-h*yi.dot(ao);return p<0?null:this.at(p/c,o)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class ma extends br{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new lt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Yn,this.combine=rh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const nu=new Ot,ki=new pa,Fs=new fa,iu=new X,Is=new X,Us=new X,Ns=new X,oo=new X,Os=new X,ru=new X,ks=new X;class Tn extends jt{constructor(e=new hn,t=new ma){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,c=s.length;o<c;o++){const h=s[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[h]=o}}}}getVertexPosition(e,t){const n=this.geometry,s=n.attributes.position,o=n.morphAttributes.position,c=n.morphTargetsRelative;t.fromBufferAttribute(s,e);const h=this.morphTargetInfluences;if(o&&h){Os.set(0,0,0);for(let f=0,d=o.length;f<d;f++){const p=h[f],g=o[f];p!==0&&(oo.fromBufferAttribute(g,e),c?Os.addScaledVector(oo,p):Os.addScaledVector(oo.sub(t),p))}t.add(Os)}return t}raycast(e,t){const n=this.geometry,s=this.material,o=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Fs.copy(n.boundingSphere),Fs.applyMatrix4(o),ki.copy(e.ray).recast(e.near),!(Fs.containsPoint(ki.origin)===!1&&(ki.intersectSphere(Fs,iu)===null||ki.origin.distanceToSquared(iu)>(e.far-e.near)**2))&&(nu.copy(o).invert(),ki.copy(e.ray).applyMatrix4(nu),!(n.boundingBox!==null&&ki.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,ki)))}_computeIntersections(e,t,n){let s;const o=this.geometry,c=this.material,h=o.index,f=o.attributes.position,d=o.attributes.uv,p=o.attributes.uv1,g=o.attributes.normal,_=o.groups,x=o.drawRange;if(h!==null)if(Array.isArray(c))for(let E=0,T=_.length;E<T;E++){const S=_[E],y=c[S.materialIndex],D=Math.max(S.start,x.start),F=Math.min(h.count,Math.min(S.start+S.count,x.start+x.count));for(let I=D,z=F;I<z;I+=3){const P=h.getX(I),V=h.getX(I+1),C=h.getX(I+2);s=Bs(this,y,e,n,d,p,g,P,V,C),s&&(s.faceIndex=Math.floor(I/3),s.face.materialIndex=S.materialIndex,t.push(s))}}else{const E=Math.max(0,x.start),T=Math.min(h.count,x.start+x.count);for(let S=E,y=T;S<y;S+=3){const D=h.getX(S),F=h.getX(S+1),I=h.getX(S+2);s=Bs(this,c,e,n,d,p,g,D,F,I),s&&(s.faceIndex=Math.floor(S/3),t.push(s))}}else if(f!==void 0)if(Array.isArray(c))for(let E=0,T=_.length;E<T;E++){const S=_[E],y=c[S.materialIndex],D=Math.max(S.start,x.start),F=Math.min(f.count,Math.min(S.start+S.count,x.start+x.count));for(let I=D,z=F;I<z;I+=3){const P=I,V=I+1,C=I+2;s=Bs(this,y,e,n,d,p,g,P,V,C),s&&(s.faceIndex=Math.floor(I/3),s.face.materialIndex=S.materialIndex,t.push(s))}}else{const E=Math.max(0,x.start),T=Math.min(f.count,x.start+x.count);for(let S=E,y=T;S<y;S+=3){const D=S,F=S+1,I=S+2;s=Bs(this,c,e,n,d,p,g,D,F,I),s&&(s.faceIndex=Math.floor(S/3),t.push(s))}}}}function av(i,e,t,n,s,o,c,h){let f;if(e.side===mn?f=n.intersectTriangle(c,o,s,!0,h):f=n.intersectTriangle(s,o,c,e.side===Ci,h),f===null)return null;ks.copy(h),ks.applyMatrix4(i.matrixWorld);const d=t.ray.origin.distanceTo(ks);return d<t.near||d>t.far?null:{distance:d,point:ks.clone(),object:i}}function Bs(i,e,t,n,s,o,c,h,f,d){i.getVertexPosition(h,Is),i.getVertexPosition(f,Us),i.getVertexPosition(d,Ns);const p=av(i,e,t,n,Is,Us,Ns,ru);if(p){const g=new X;Ln.getBarycoord(ru,Is,Us,Ns,g),s&&(p.uv=Ln.getInterpolatedAttribute(s,h,f,d,g,new Qe)),o&&(p.uv1=Ln.getInterpolatedAttribute(o,h,f,d,g,new Qe)),c&&(p.normal=Ln.getInterpolatedAttribute(c,h,f,d,g,new X),p.normal.dot(n.direction)>0&&p.normal.multiplyScalar(-1));const _={a:h,b:f,c:d,normal:new X,materialIndex:0};Ln.getNormal(Is,Us,Ns,_.normal),p.face=_,p.barycoord=g}return p}class ov extends un{constructor(e=null,t=1,n=1,s,o,c,h,f,d=en,p=en,g,_){super(null,c,h,f,d,p,s,o,g,_),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const lo=new X,lv=new X,cv=new rt;class si{constructor(e=new X(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const s=lo.subVectors(n,t).cross(lv.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(lo),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const o=-(e.start.dot(this.normal)+this.constant)/s;return o<0||o>1?null:t.copy(e.start).addScaledVector(n,o)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||cv.getNormalMatrix(e),s=this.coplanarPoint(lo).applyMatrix4(e),o=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(o),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Bi=new fa,uv=new Qe(.5,.5),zs=new X;class Ul{constructor(e=new si,t=new si,n=new si,s=new si,o=new si,c=new si){this.planes=[e,t,n,s,o,c]}set(e,t,n,s,o,c){const h=this.planes;return h[0].copy(e),h[1].copy(t),h[2].copy(n),h[3].copy(s),h[4].copy(o),h[5].copy(c),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=$n,n=!1){const s=this.planes,o=e.elements,c=o[0],h=o[1],f=o[2],d=o[3],p=o[4],g=o[5],_=o[6],x=o[7],E=o[8],T=o[9],S=o[10],y=o[11],D=o[12],F=o[13],I=o[14],z=o[15];if(s[0].setComponents(d-c,x-p,y-E,z-D).normalize(),s[1].setComponents(d+c,x+p,y+E,z+D).normalize(),s[2].setComponents(d+h,x+g,y+T,z+F).normalize(),s[3].setComponents(d-h,x-g,y-T,z-F).normalize(),n)s[4].setComponents(f,_,S,I).normalize(),s[5].setComponents(d-f,x-_,y-S,z-I).normalize();else if(s[4].setComponents(d-f,x-_,y-S,z-I).normalize(),t===$n)s[5].setComponents(d+f,x+_,y+S,z+I).normalize();else if(t===qr)s[5].setComponents(f,_,S,I).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Bi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Bi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Bi)}intersectsSprite(e){Bi.center.set(0,0,0);const t=uv.distanceTo(e.center);return Bi.radius=.7071067811865476+t,Bi.applyMatrix4(e.matrixWorld),this.intersectsSphere(Bi)}intersectsSphere(e){const t=this.planes,n=e.center,s=-e.radius;for(let o=0;o<6;o++)if(t[o].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const s=t[n];if(zs.x=s.normal.x>0?e.max.x:e.min.x,zs.y=s.normal.y>0?e.max.y:e.min.y,zs.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(zs)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Nl extends br{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new lt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const oa=new X,la=new X,su=new Ot,Br=new pa,Vs=new fa,co=new X,au=new X;class wh extends jt{constructor(e=new hn,t=new Nl){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[0];for(let s=1,o=t.count;s<o;s++)oa.fromBufferAttribute(t,s-1),la.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=oa.distanceTo(la);e.setAttribute("lineDistance",new qt(n,1))}else qe("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){const n=this.geometry,s=this.matrixWorld,o=e.params.Line.threshold,c=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Vs.copy(n.boundingSphere),Vs.applyMatrix4(s),Vs.radius+=o,e.ray.intersectsSphere(Vs)===!1)return;su.copy(s).invert(),Br.copy(e.ray).applyMatrix4(su);const h=o/((this.scale.x+this.scale.y+this.scale.z)/3),f=h*h,d=this.isLineSegments?2:1,p=n.index,_=n.attributes.position;if(p!==null){const x=Math.max(0,c.start),E=Math.min(p.count,c.start+c.count);for(let T=x,S=E-1;T<S;T+=d){const y=p.getX(T),D=p.getX(T+1),F=Hs(this,e,Br,f,y,D,T);F&&t.push(F)}if(this.isLineLoop){const T=p.getX(E-1),S=p.getX(x),y=Hs(this,e,Br,f,T,S,E-1);y&&t.push(y)}}else{const x=Math.max(0,c.start),E=Math.min(_.count,c.start+c.count);for(let T=x,S=E-1;T<S;T+=d){const y=Hs(this,e,Br,f,T,T+1,T);y&&t.push(y)}if(this.isLineLoop){const T=Hs(this,e,Br,f,E-1,x,E-1);T&&t.push(T)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,c=s.length;o<c;o++){const h=s[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[h]=o}}}}}function Hs(i,e,t,n,s,o,c){const h=i.geometry.attributes.position;if(oa.fromBufferAttribute(h,s),la.fromBufferAttribute(h,o),t.distanceSqToSegment(oa,la,co,au)>n)return;co.applyMatrix4(i.matrixWorld);const d=e.ray.origin.distanceTo(co);if(!(d<e.near||d>e.far))return{distance:d,point:au.clone().applyMatrix4(i.matrixWorld),index:c,face:null,faceIndex:null,barycoord:null,object:i}}const ou=new X,lu=new X;class hv extends wh{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[];for(let s=0,o=t.count;s<o;s+=2)ou.fromBufferAttribute(t,s),lu.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+ou.distanceTo(lu);e.setAttribute("lineDistance",new qt(n,1))}else qe("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class Th extends un{constructor(e=[],t=Yi,n,s,o,c,h,f,d,p){super(e,t,n,s,o,c,h,f,d,p),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Yr extends un{constructor(e,t,n=qn,s,o,c,h=en,f=en,d,p=di,g=1){if(p!==di&&p!==Xi)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const _={width:e,height:t,depth:g};super(_,s,o,c,h,f,p,n,d),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ll(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}class dv extends Yr{constructor(e,t=qn,n=Yi,s,o,c=en,h=en,f,d=di){const p={width:e,height:e,depth:1},g=[p,p,p,p,p,p];super(e,e,t,n,s,o,c,h,f,d),this.image=g,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class Ah extends un{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class es extends hn{constructor(e=1,t=1,n=1,s=1,o=1,c=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:o,depthSegments:c};const h=this;s=Math.floor(s),o=Math.floor(o),c=Math.floor(c);const f=[],d=[],p=[],g=[];let _=0,x=0;E("z","y","x",-1,-1,n,t,e,c,o,0),E("z","y","x",1,-1,n,t,-e,c,o,1),E("x","z","y",1,1,e,n,t,s,c,2),E("x","z","y",1,-1,e,n,-t,s,c,3),E("x","y","z",1,-1,e,t,n,s,o,4),E("x","y","z",-1,-1,e,t,-n,s,o,5),this.setIndex(f),this.setAttribute("position",new qt(d,3)),this.setAttribute("normal",new qt(p,3)),this.setAttribute("uv",new qt(g,2));function E(T,S,y,D,F,I,z,P,V,C,L){const O=I/V,B=z/C,Y=I/2,ee=z/2,K=P/2,ne=V+1,Z=C+1;let ie=0,pe=0;const ve=new X;for(let De=0;De<Z;De++){const Ne=De*B-ee;for(let Le=0;Le<ne;Le++){const Ke=Le*O-Y;ve[T]=Ke*D,ve[S]=Ne*F,ve[y]=K,d.push(ve.x,ve.y,ve.z),ve[T]=0,ve[S]=0,ve[y]=P>0?1:-1,p.push(ve.x,ve.y,ve.z),g.push(Le/V),g.push(1-De/C),ie+=1}}for(let De=0;De<C;De++)for(let Ne=0;Ne<V;Ne++){const Le=_+Ne+ne*De,Ke=_+Ne+ne*(De+1),et=_+(Ne+1)+ne*(De+1),ct=_+(Ne+1)+ne*De;f.push(Le,Ke,ct),f.push(Ke,et,ct),pe+=6}h.addGroup(x,pe,L),x+=pe,_+=ie}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new es(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class Ol extends hn{constructor(e=1,t=1,n=1,s=32,o=1,c=!1,h=0,f=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:o,openEnded:c,thetaStart:h,thetaLength:f};const d=this;s=Math.floor(s),o=Math.floor(o);const p=[],g=[],_=[],x=[];let E=0;const T=[],S=n/2;let y=0;D(),c===!1&&(e>0&&F(!0),t>0&&F(!1)),this.setIndex(p),this.setAttribute("position",new qt(g,3)),this.setAttribute("normal",new qt(_,3)),this.setAttribute("uv",new qt(x,2));function D(){const I=new X,z=new X;let P=0;const V=(t-e)/n;for(let C=0;C<=o;C++){const L=[],O=C/o,B=O*(t-e)+e;for(let Y=0;Y<=s;Y++){const ee=Y/s,K=ee*f+h,ne=Math.sin(K),Z=Math.cos(K);z.x=B*ne,z.y=-O*n+S,z.z=B*Z,g.push(z.x,z.y,z.z),I.set(ne,V,Z).normalize(),_.push(I.x,I.y,I.z),x.push(ee,1-O),L.push(E++)}T.push(L)}for(let C=0;C<s;C++)for(let L=0;L<o;L++){const O=T[L][C],B=T[L+1][C],Y=T[L+1][C+1],ee=T[L][C+1];(e>0||L!==0)&&(p.push(O,B,ee),P+=3),(t>0||L!==o-1)&&(p.push(B,Y,ee),P+=3)}d.addGroup(y,P,0),y+=P}function F(I){const z=E,P=new Qe,V=new X;let C=0;const L=I===!0?e:t,O=I===!0?1:-1;for(let Y=1;Y<=s;Y++)g.push(0,S*O,0),_.push(0,O,0),x.push(.5,.5),E++;const B=E;for(let Y=0;Y<=s;Y++){const K=Y/s*f+h,ne=Math.cos(K),Z=Math.sin(K);V.x=L*Z,V.y=S*O,V.z=L*ne,g.push(V.x,V.y,V.z),_.push(0,O,0),P.x=ne*.5+.5,P.y=Z*.5*O+.5,x.push(P.x,P.y),E++}for(let Y=0;Y<s;Y++){const ee=z+Y,K=B+Y;I===!0?p.push(K,K+1,ee):p.push(K+1,K,ee),C+=3}d.addGroup(y,C,I===!0?1:2),y+=C}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ol(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class kl extends Ol{constructor(e=1,t=1,n=32,s=1,o=!1,c=0,h=Math.PI*2){super(0,e,t,n,s,o,c,h),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:o,thetaStart:c,thetaLength:h}}static fromJSON(e){return new kl(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class ts extends hn{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};const o=e/2,c=t/2,h=Math.floor(n),f=Math.floor(s),d=h+1,p=f+1,g=e/h,_=t/f,x=[],E=[],T=[],S=[];for(let y=0;y<p;y++){const D=y*_-c;for(let F=0;F<d;F++){const I=F*g-o;E.push(I,-D,0),T.push(0,0,1),S.push(F/h),S.push(1-y/f)}}for(let y=0;y<f;y++)for(let D=0;D<h;D++){const F=D+d*y,I=D+d*(y+1),z=D+1+d*(y+1),P=D+1+d*y;x.push(F,I,P),x.push(I,z,P)}this.setIndex(x),this.setAttribute("position",new qt(E,3)),this.setAttribute("normal",new qt(T,3)),this.setAttribute("uv",new qt(S,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ts(e.width,e.height,e.widthSegments,e.heightSegments)}}function Mr(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(qe("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function ln(i){const e={};for(let t=0;t<i.length;t++){const n=Mr(i[t]);for(const s in n)e[s]=n[s]}return e}function fv(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Ch(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:St.workingColorSpace}const pv={clone:Mr,merge:ln};var mv=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,_v=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Kn extends br{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=mv,this.fragmentShader=_v,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Mr(e.uniforms),this.uniformsGroups=fv(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const c=this.uniforms[s].value;c&&c.isTexture?t.uniforms[s]={type:"t",value:c.toJSON(e).uuid}:c&&c.isColor?t.uniforms[s]={type:"c",value:c.getHex()}:c&&c.isVector2?t.uniforms[s]={type:"v2",value:c.toArray()}:c&&c.isVector3?t.uniforms[s]={type:"v3",value:c.toArray()}:c&&c.isVector4?t.uniforms[s]={type:"v4",value:c.toArray()}:c&&c.isMatrix3?t.uniforms[s]={type:"m3",value:c.toArray()}:c&&c.isMatrix4?t.uniforms[s]={type:"m4",value:c.toArray()}:t.uniforms[s]={value:c}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class gv extends Kn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class cu extends br{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new lt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new lt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=xh,this.normalScale=new Qe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Yn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class vv extends br{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Cg,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class xv extends br{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const uu={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(hu(i)||(this.files[i]=e))},get:function(i){if(this.enabled!==!1&&!hu(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function hu(i){try{const e=i.slice(i.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}class yv{constructor(e,t,n){const s=this;let o=!1,c=0,h=0,f;const d=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(p){h++,o===!1&&s.onStart!==void 0&&s.onStart(p,c,h),o=!0},this.itemEnd=function(p){c++,s.onProgress!==void 0&&s.onProgress(p,c,h),c===h&&(o=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(p){s.onError!==void 0&&s.onError(p)},this.resolveURL=function(p){return f?f(p):p},this.setURLModifier=function(p){return f=p,this},this.addHandler=function(p,g){return d.push(p,g),this},this.removeHandler=function(p){const g=d.indexOf(p);return g!==-1&&d.splice(g,2),this},this.getHandler=function(p){for(let g=0,_=d.length;g<_;g+=2){const x=d[g],E=d[g+1];if(x.global&&(x.lastIndex=0),x.test(p))return E}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}}const Sv=new yv;class Bl{constructor(e){this.manager=e!==void 0?e:Sv,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){const n=this;return new Promise(function(s,o){n.load(e,s,t,o)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}}Bl.DEFAULT_MATERIAL_NAME="__DEFAULT";const ri={};class Ev extends Error{constructor(e,t){super(e),this.response=t}}class Mv extends Bl{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const o=uu.get(`file:${e}`);if(o!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(o),this.manager.itemEnd(e)},0),o;if(ri[e]!==void 0){ri[e].push({onLoad:t,onProgress:n,onError:s});return}ri[e]=[],ri[e].push({onLoad:t,onProgress:n,onError:s});const c=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),h=this.mimeType,f=this.responseType;fetch(c).then(d=>{if(d.status===200||d.status===0){if(d.status===0&&qe("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||d.body===void 0||d.body.getReader===void 0)return d;const p=ri[e],g=d.body.getReader(),_=d.headers.get("X-File-Size")||d.headers.get("Content-Length"),x=_?parseInt(_):0,E=x!==0;let T=0;const S=new ReadableStream({start(y){D();function D(){g.read().then(({done:F,value:I})=>{if(F)y.close();else{T+=I.byteLength;const z=new ProgressEvent("progress",{lengthComputable:E,loaded:T,total:x});for(let P=0,V=p.length;P<V;P++){const C=p[P];C.onProgress&&C.onProgress(z)}y.enqueue(I),D()}},F=>{y.error(F)})}}});return new Response(S)}else throw new Ev(`fetch for "${d.url}" responded with ${d.status}: ${d.statusText}`,d)}).then(d=>{switch(f){case"arraybuffer":return d.arrayBuffer();case"blob":return d.blob();case"document":return d.text().then(p=>new DOMParser().parseFromString(p,h));case"json":return d.json();default:if(h==="")return d.text();{const g=/charset="?([^;"\s]*)"?/i.exec(h),_=g&&g[1]?g[1].toLowerCase():void 0,x=new TextDecoder(_);return d.arrayBuffer().then(E=>x.decode(E))}}}).then(d=>{uu.add(`file:${e}`,d);const p=ri[e];delete ri[e];for(let g=0,_=p.length;g<_;g++){const x=p[g];x.onLoad&&x.onLoad(d)}}).catch(d=>{const p=ri[e];if(p===void 0)throw this.manager.itemError(e),d;delete ri[e];for(let g=0,_=p.length;g<_;g++){const x=p[g];x.onError&&x.onError(d)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}}class Rh extends jt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new lt(e),this.intensity=t}dispose(){this.dispatchEvent({type:"dispose"})}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}class bv extends Rh{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(jt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new lt(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){const t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}}const uo=new Ot,du=new X,fu=new X;class wv{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Qe(512,512),this.mapType=vn,this.map=null,this.mapPass=null,this.matrix=new Ot,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ul,this._frameExtents=new Qe(1,1),this._viewportCount=1,this._viewports=[new Bt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;du.setFromMatrixPosition(e.matrixWorld),t.position.copy(du),fu.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(fu),t.updateMatrixWorld(),uo.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(uo,t.coordinateSystem,t.reversedDepth),t.coordinateSystem===qr||t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(uo)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const Gs=new X,Ws=new In,Vn=new X;class Ph extends jt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ot,this.projectionMatrix=new Ot,this.projectionMatrixInverse=new Ot,this.coordinateSystem=$n,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Gs,Ws,Vn),Vn.x===1&&Vn.y===1&&Vn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Gs,Ws,Vn.set(1,1,1)).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorld.decompose(Gs,Ws,Vn),Vn.x===1&&Vn.y===1&&Vn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Gs,Ws,Vn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const Si=new X,pu=new Qe,mu=new Qe;class wn extends Ph{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=ml*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(ta*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ml*2*Math.atan(Math.tan(ta*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Si.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Si.x,Si.y).multiplyScalar(-e/Si.z),Si.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Si.x,Si.y).multiplyScalar(-e/Si.z)}getViewSize(e,t){return this.getViewBounds(e,pu,mu),t.subVectors(mu,pu)}setViewOffset(e,t,n,s,o,c){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=o,this.view.height=c,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(ta*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,o=-.5*s;const c=this.view;if(this.view!==null&&this.view.enabled){const f=c.fullWidth,d=c.fullHeight;o+=c.offsetX*s/f,t-=c.offsetY*n/d,s*=c.width/f,n*=c.height/d}const h=this.filmOffset;h!==0&&(o+=e*h/this.getFilmWidth()),this.projectionMatrix.makePerspective(o,o+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class zl extends Ph{constructor(e=-1,t=1,n=1,s=-1,o=.1,c=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=o,this.far=c,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,o,c){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=o,this.view.height=c,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let o=n-e,c=n+e,h=s+t,f=s-t;if(this.view!==null&&this.view.enabled){const d=(this.right-this.left)/this.view.fullWidth/this.zoom,p=(this.top-this.bottom)/this.view.fullHeight/this.zoom;o+=d*this.view.offsetX,c=o+d*this.view.width,h-=p*this.view.offsetY,f=h-p*this.view.height}this.projectionMatrix.makeOrthographic(o,c,h,f,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class Tv extends wv{constructor(){super(new zl(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class _u extends Rh{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(jt.DEFAULT_UP),this.updateMatrix(),this.target=new jt,this.shadow=new Tv}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}}const hr=-90,dr=1;class Av extends jt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new wn(hr,dr,e,t);s.layers=this.layers,this.add(s);const o=new wn(hr,dr,e,t);o.layers=this.layers,this.add(o);const c=new wn(hr,dr,e,t);c.layers=this.layers,this.add(c);const h=new wn(hr,dr,e,t);h.layers=this.layers,this.add(h);const f=new wn(hr,dr,e,t);f.layers=this.layers,this.add(f);const d=new wn(hr,dr,e,t);d.layers=this.layers,this.add(d)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,s,o,c,h,f]=t;for(const d of t)this.remove(d);if(e===$n)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),o.up.set(0,0,-1),o.lookAt(0,1,0),c.up.set(0,0,1),c.lookAt(0,-1,0),h.up.set(0,1,0),h.lookAt(0,0,1),f.up.set(0,1,0),f.lookAt(0,0,-1);else if(e===qr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),o.up.set(0,0,1),o.lookAt(0,1,0),c.up.set(0,0,-1),c.lookAt(0,-1,0),h.up.set(0,-1,0),h.lookAt(0,0,1),f.up.set(0,-1,0),f.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const d of t)this.add(d),d.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[o,c,h,f,d,p]=this.children,g=e.getRenderTarget(),_=e.getActiveCubeFace(),x=e.getActiveMipmapLevel(),E=e.xr.enabled;e.xr.enabled=!1;const T=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let S=!1;e.isWebGLRenderer===!0?S=e.state.buffers.depth.getReversed():S=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),S&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,1,s),S&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(n,2,s),S&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(n,3,s),S&&e.autoClear===!1&&e.clearDepth(),e.render(t,f),e.setRenderTarget(n,4,s),S&&e.autoClear===!1&&e.clearDepth(),e.render(t,d),n.texture.generateMipmaps=T,e.setRenderTarget(n,5,s),S&&e.autoClear===!1&&e.clearDepth(),e.render(t,p),e.setRenderTarget(g,_,x),e.xr.enabled=E,n.texture.needsPMREMUpdate=!0}}class Cv extends wn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}}const gu=new Ot;class Rv{constructor(e,t,n=0,s=1/0){this.ray=new pa(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new Fl,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):yt("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return gu.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(gu),this}intersectObject(e,t=!0,n=[]){return _l(e,this,n,t),n.sort(vu),n}intersectObjects(e,t=!0,n=[]){for(let s=0,o=e.length;s<o;s++)_l(e[s],this,n,t);return n.sort(vu),n}}function vu(i,e){return i.distance-e.distance}function _l(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){const o=i.children;for(let c=0,h=o.length;c<h;c++)_l(o[c],e,t,!0)}}class xu{constructor(e=1,t=0,n=0){this.radius=e,this.phi=t,this.theta=n}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=ht(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(ht(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}class Pv extends hv{constructor(e=10,t=10,n=4473924,s=8947848){n=new lt(n),s=new lt(s);const o=t/2,c=e/t,h=e/2,f=[],d=[];for(let _=0,x=0,E=-h;_<=t;_++,E+=c){f.push(-h,0,E,h,0,E),f.push(E,0,-h,E,0,h);const T=_===o?n:s;T.toArray(d,x),x+=3,T.toArray(d,x),x+=3,T.toArray(d,x),x+=3,T.toArray(d,x),x+=3}const p=new hn;p.setAttribute("position",new qt(f,3)),p.setAttribute("color",new qt(d,3));const g=new Nl({vertexColors:!0,toneMapped:!1});super(p,g),this.type="GridHelper"}dispose(){this.geometry.dispose(),this.material.dispose()}}const yu=new X;let $s,ho;class Dh extends jt{constructor(e=new X(0,0,1),t=new X(0,0,0),n=1,s=16776960,o=n*.2,c=o*.2){super(),this.type="ArrowHelper",$s===void 0&&($s=new hn,$s.setAttribute("position",new qt([0,0,0,0,1,0],3)),ho=new kl(.5,1,5,1),ho.translate(0,-.5,0)),this.position.copy(t),this.line=new wh($s,new Nl({color:s,toneMapped:!1})),this.line.matrixAutoUpdate=!1,this.add(this.line),this.cone=new Tn(ho,new ma({color:s,toneMapped:!1})),this.cone.matrixAutoUpdate=!1,this.add(this.cone),this.setDirection(e),this.setLength(n,o,c)}setDirection(e){if(e.y>.99999)this.quaternion.set(0,0,0,1);else if(e.y<-.99999)this.quaternion.set(1,0,0,0);else{yu.set(e.z,0,-e.x).normalize();const t=Math.acos(e.y);this.quaternion.setFromAxisAngle(yu,t)}}setLength(e,t=e*.2,n=t*.2){this.line.scale.set(1,Math.max(1e-4,e-t),1),this.line.updateMatrix(),this.cone.scale.set(n,t,n),this.cone.position.y=e,this.cone.updateMatrix()}setColor(e){this.line.material.color.set(e),this.cone.material.color.set(e)}copy(e){return super.copy(e,!1),this.line.copy(e.line),this.cone.copy(e.cone),this}dispose(){this.line.geometry.dispose(),this.line.material.dispose(),this.cone.geometry.dispose(),this.cone.material.dispose()}}class Dv extends Zi{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){if(e===void 0){qe("Controls: connect() now requires an element.");return}this.domElement!==null&&this.disconnect(),this.domElement=e}disconnect(){}dispose(){}update(){}}function Su(i,e,t,n){const s=Lv(n);switch(t){case _h:return i*e;case vh:return i*e/s.components*s.byteLength;case Al:return i*e/s.components*s.byteLength;case Sr:return i*e*2/s.components*s.byteLength;case Cl:return i*e*2/s.components*s.byteLength;case gh:return i*e*3/s.components*s.byteLength;case Fn:return i*e*4/s.components*s.byteLength;case Rl:return i*e*4/s.components*s.byteLength;case Zs:case Js:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Qs:case ea:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case ko:case zo:return Math.max(i,16)*Math.max(e,8)/4;case Oo:case Bo:return Math.max(i,8)*Math.max(e,8)/2;case Vo:case Ho:case Wo:case $o:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Go:case Xo:case jo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case qo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Yo:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Ko:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Zo:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Jo:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Qo:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case el:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case tl:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case nl:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case il:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case rl:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case sl:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case al:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case ol:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case ll:case cl:case ul:return Math.ceil(i/4)*Math.ceil(e/4)*16;case hl:case dl:return Math.ceil(i/4)*Math.ceil(e/4)*8;case fl:case pl:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Lv(i){switch(i){case vn:case dh:return{byteLength:1,components:1};case Xr:case fh:case hi:return{byteLength:2,components:1};case wl:case Tl:return{byteLength:2,components:4};case qn:case bl:case Wn:return{byteLength:4,components:1};case ph:case mh:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:El}}));typeof window<"u"&&(window.__THREE__?qe("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=El);function Lh(){let i=null,e=!1,t=null,n=null;function s(o,c){t(o,c),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(o){t=o},setContext:function(o){i=o}}}function Fv(i){const e=new WeakMap;function t(h,f){const d=h.array,p=h.usage,g=d.byteLength,_=i.createBuffer();i.bindBuffer(f,_),i.bufferData(f,d,p),h.onUploadCallback();let x;if(d instanceof Float32Array)x=i.FLOAT;else if(typeof Float16Array<"u"&&d instanceof Float16Array)x=i.HALF_FLOAT;else if(d instanceof Uint16Array)h.isFloat16BufferAttribute?x=i.HALF_FLOAT:x=i.UNSIGNED_SHORT;else if(d instanceof Int16Array)x=i.SHORT;else if(d instanceof Uint32Array)x=i.UNSIGNED_INT;else if(d instanceof Int32Array)x=i.INT;else if(d instanceof Int8Array)x=i.BYTE;else if(d instanceof Uint8Array)x=i.UNSIGNED_BYTE;else if(d instanceof Uint8ClampedArray)x=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+d);return{buffer:_,type:x,bytesPerElement:d.BYTES_PER_ELEMENT,version:h.version,size:g}}function n(h,f,d){const p=f.array,g=f.updateRanges;if(i.bindBuffer(d,h),g.length===0)i.bufferSubData(d,0,p);else{g.sort((x,E)=>x.start-E.start);let _=0;for(let x=1;x<g.length;x++){const E=g[_],T=g[x];T.start<=E.start+E.count+1?E.count=Math.max(E.count,T.start+T.count-E.start):(++_,g[_]=T)}g.length=_+1;for(let x=0,E=g.length;x<E;x++){const T=g[x];i.bufferSubData(d,T.start*p.BYTES_PER_ELEMENT,p,T.start,T.count)}f.clearUpdateRanges()}f.onUploadCallback()}function s(h){return h.isInterleavedBufferAttribute&&(h=h.data),e.get(h)}function o(h){h.isInterleavedBufferAttribute&&(h=h.data);const f=e.get(h);f&&(i.deleteBuffer(f.buffer),e.delete(h))}function c(h,f){if(h.isInterleavedBufferAttribute&&(h=h.data),h.isGLBufferAttribute){const p=e.get(h);(!p||p.version<h.version)&&e.set(h,{buffer:h.buffer,type:h.type,bytesPerElement:h.elementSize,version:h.version});return}const d=e.get(h);if(d===void 0)e.set(h,t(h,f));else if(d.version<h.version){if(d.size!==h.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(d.buffer,h,f),d.version=h.version}}return{get:s,remove:o,update:c}}var Iv=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Uv=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Nv=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Ov=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,kv=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Bv=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,zv=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Vv=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Hv=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Gv=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Wv=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,$v=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Xv=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,jv=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,qv=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Yv=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Kv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Zv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Jv=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Qv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,e0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,t0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,n0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,i0=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,r0=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,s0=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,a0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,o0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,l0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,c0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,u0="gl_FragColor = linearToOutputTexel( gl_FragColor );",h0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,d0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,f0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,p0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,m0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,_0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,g0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,v0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,x0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,y0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,S0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,E0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,M0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,b0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,w0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,T0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,A0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,C0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,R0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,P0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,D0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,L0=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
		vec3 iridescenceFresnelDielectric;
		vec3 iridescenceFresnelMetallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return v;
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
vec3 BRDF_GGX_Multiscatter( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 singleScatter = BRDF_GGX( lightDir, viewDir, normal, material );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 dfgV = texture2D( dfgLUT, vec2( material.roughness, dotNV ) ).rg;
	vec2 dfgL = texture2D( dfgLUT, vec2( material.roughness, dotNL ) ).rg;
	vec3 FssEss_V = material.specularColorBlended * dfgV.x + material.specularF90 * dfgV.y;
	vec3 FssEss_L = material.specularColorBlended * dfgL.x + material.specularF90 * dfgL.y;
	float Ess_V = dfgV.x + dfgV.y;
	float Ess_L = dfgL.x + dfgL.y;
	float Ems_V = 1.0 - Ess_V;
	float Ems_L = 1.0 - Ess_L;
	vec3 Favg = material.specularColorBlended + ( 1.0 - material.specularColorBlended ) * 0.047619;
	vec3 Fms = FssEss_V * FssEss_L * Favg / ( 1.0 - Ems_V * Ems_L * Favg + EPSILON );
	float compensationFactor = Ems_V * Ems_L;
	vec3 multiScatter = Fms * compensationFactor;
	return singleScatter + multiScatter;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnelDielectric, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceFresnelMetallic, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,F0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( material.iridescenceFresnelDielectric, material.iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,I0=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,U0=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,N0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,O0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,k0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,B0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,z0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,V0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,H0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,G0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,W0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,$0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,X0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,j0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,q0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Y0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,K0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Z0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,J0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Q0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ex=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,tx=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,nx=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,ix=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,rx=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,sx=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,ax=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,ox=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,lx=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,cx=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ux=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,hx=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dx=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,fx=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,px=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,mx=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,_x=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,gx=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,vx=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,xx=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,yx=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Sx=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Ex=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Mx=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,bx=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,wx=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Tx=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Ax=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Cx=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Rx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Px=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Dx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Lx=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Fx=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Ix=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ux=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Nx=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ox=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,kx=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Bx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,zx=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Vx=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Hx=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Gx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Wx=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,$x=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Xx=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,jx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,qx=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Yx=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Kx=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Zx=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Jx=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Qx=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,ey=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,ty=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ny=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,iy=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,ry=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,sy=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ay=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,oy=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,ly=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,cy=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,uy=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,hy=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,dy=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,at={alphahash_fragment:Iv,alphahash_pars_fragment:Uv,alphamap_fragment:Nv,alphamap_pars_fragment:Ov,alphatest_fragment:kv,alphatest_pars_fragment:Bv,aomap_fragment:zv,aomap_pars_fragment:Vv,batching_pars_vertex:Hv,batching_vertex:Gv,begin_vertex:Wv,beginnormal_vertex:$v,bsdfs:Xv,iridescence_fragment:jv,bumpmap_pars_fragment:qv,clipping_planes_fragment:Yv,clipping_planes_pars_fragment:Kv,clipping_planes_pars_vertex:Zv,clipping_planes_vertex:Jv,color_fragment:Qv,color_pars_fragment:e0,color_pars_vertex:t0,color_vertex:n0,common:i0,cube_uv_reflection_fragment:r0,defaultnormal_vertex:s0,displacementmap_pars_vertex:a0,displacementmap_vertex:o0,emissivemap_fragment:l0,emissivemap_pars_fragment:c0,colorspace_fragment:u0,colorspace_pars_fragment:h0,envmap_fragment:d0,envmap_common_pars_fragment:f0,envmap_pars_fragment:p0,envmap_pars_vertex:m0,envmap_physical_pars_fragment:T0,envmap_vertex:_0,fog_vertex:g0,fog_pars_vertex:v0,fog_fragment:x0,fog_pars_fragment:y0,gradientmap_pars_fragment:S0,lightmap_pars_fragment:E0,lights_lambert_fragment:M0,lights_lambert_pars_fragment:b0,lights_pars_begin:w0,lights_toon_fragment:A0,lights_toon_pars_fragment:C0,lights_phong_fragment:R0,lights_phong_pars_fragment:P0,lights_physical_fragment:D0,lights_physical_pars_fragment:L0,lights_fragment_begin:F0,lights_fragment_maps:I0,lights_fragment_end:U0,logdepthbuf_fragment:N0,logdepthbuf_pars_fragment:O0,logdepthbuf_pars_vertex:k0,logdepthbuf_vertex:B0,map_fragment:z0,map_pars_fragment:V0,map_particle_fragment:H0,map_particle_pars_fragment:G0,metalnessmap_fragment:W0,metalnessmap_pars_fragment:$0,morphinstance_vertex:X0,morphcolor_vertex:j0,morphnormal_vertex:q0,morphtarget_pars_vertex:Y0,morphtarget_vertex:K0,normal_fragment_begin:Z0,normal_fragment_maps:J0,normal_pars_fragment:Q0,normal_pars_vertex:ex,normal_vertex:tx,normalmap_pars_fragment:nx,clearcoat_normal_fragment_begin:ix,clearcoat_normal_fragment_maps:rx,clearcoat_pars_fragment:sx,iridescence_pars_fragment:ax,opaque_fragment:ox,packing:lx,premultiplied_alpha_fragment:cx,project_vertex:ux,dithering_fragment:hx,dithering_pars_fragment:dx,roughnessmap_fragment:fx,roughnessmap_pars_fragment:px,shadowmap_pars_fragment:mx,shadowmap_pars_vertex:_x,shadowmap_vertex:gx,shadowmask_pars_fragment:vx,skinbase_vertex:xx,skinning_pars_vertex:yx,skinning_vertex:Sx,skinnormal_vertex:Ex,specularmap_fragment:Mx,specularmap_pars_fragment:bx,tonemapping_fragment:wx,tonemapping_pars_fragment:Tx,transmission_fragment:Ax,transmission_pars_fragment:Cx,uv_pars_fragment:Rx,uv_pars_vertex:Px,uv_vertex:Dx,worldpos_vertex:Lx,background_vert:Fx,background_frag:Ix,backgroundCube_vert:Ux,backgroundCube_frag:Nx,cube_vert:Ox,cube_frag:kx,depth_vert:Bx,depth_frag:zx,distance_vert:Vx,distance_frag:Hx,equirect_vert:Gx,equirect_frag:Wx,linedashed_vert:$x,linedashed_frag:Xx,meshbasic_vert:jx,meshbasic_frag:qx,meshlambert_vert:Yx,meshlambert_frag:Kx,meshmatcap_vert:Zx,meshmatcap_frag:Jx,meshnormal_vert:Qx,meshnormal_frag:ey,meshphong_vert:ty,meshphong_frag:ny,meshphysical_vert:iy,meshphysical_frag:ry,meshtoon_vert:sy,meshtoon_frag:ay,points_vert:oy,points_frag:ly,shadow_vert:cy,shadow_frag:uy,sprite_vert:hy,sprite_frag:dy},Re={common:{diffuse:{value:new lt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new rt},alphaMap:{value:null},alphaMapTransform:{value:new rt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new rt}},envmap:{envMap:{value:null},envMapRotation:{value:new rt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new rt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new rt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new rt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new rt},normalScale:{value:new Qe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new rt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new rt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new rt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new rt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new lt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new lt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new rt},alphaTest:{value:0},uvTransform:{value:new rt}},sprite:{diffuse:{value:new lt(16777215)},opacity:{value:1},center:{value:new Qe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new rt},alphaMap:{value:null},alphaMapTransform:{value:new rt},alphaTest:{value:0}}},Gn={basic:{uniforms:ln([Re.common,Re.specularmap,Re.envmap,Re.aomap,Re.lightmap,Re.fog]),vertexShader:at.meshbasic_vert,fragmentShader:at.meshbasic_frag},lambert:{uniforms:ln([Re.common,Re.specularmap,Re.envmap,Re.aomap,Re.lightmap,Re.emissivemap,Re.bumpmap,Re.normalmap,Re.displacementmap,Re.fog,Re.lights,{emissive:{value:new lt(0)},envMapIntensity:{value:1}}]),vertexShader:at.meshlambert_vert,fragmentShader:at.meshlambert_frag},phong:{uniforms:ln([Re.common,Re.specularmap,Re.envmap,Re.aomap,Re.lightmap,Re.emissivemap,Re.bumpmap,Re.normalmap,Re.displacementmap,Re.fog,Re.lights,{emissive:{value:new lt(0)},specular:{value:new lt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:at.meshphong_vert,fragmentShader:at.meshphong_frag},standard:{uniforms:ln([Re.common,Re.envmap,Re.aomap,Re.lightmap,Re.emissivemap,Re.bumpmap,Re.normalmap,Re.displacementmap,Re.roughnessmap,Re.metalnessmap,Re.fog,Re.lights,{emissive:{value:new lt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:at.meshphysical_vert,fragmentShader:at.meshphysical_frag},toon:{uniforms:ln([Re.common,Re.aomap,Re.lightmap,Re.emissivemap,Re.bumpmap,Re.normalmap,Re.displacementmap,Re.gradientmap,Re.fog,Re.lights,{emissive:{value:new lt(0)}}]),vertexShader:at.meshtoon_vert,fragmentShader:at.meshtoon_frag},matcap:{uniforms:ln([Re.common,Re.bumpmap,Re.normalmap,Re.displacementmap,Re.fog,{matcap:{value:null}}]),vertexShader:at.meshmatcap_vert,fragmentShader:at.meshmatcap_frag},points:{uniforms:ln([Re.points,Re.fog]),vertexShader:at.points_vert,fragmentShader:at.points_frag},dashed:{uniforms:ln([Re.common,Re.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:at.linedashed_vert,fragmentShader:at.linedashed_frag},depth:{uniforms:ln([Re.common,Re.displacementmap]),vertexShader:at.depth_vert,fragmentShader:at.depth_frag},normal:{uniforms:ln([Re.common,Re.bumpmap,Re.normalmap,Re.displacementmap,{opacity:{value:1}}]),vertexShader:at.meshnormal_vert,fragmentShader:at.meshnormal_frag},sprite:{uniforms:ln([Re.sprite,Re.fog]),vertexShader:at.sprite_vert,fragmentShader:at.sprite_frag},background:{uniforms:{uvTransform:{value:new rt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:at.background_vert,fragmentShader:at.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new rt}},vertexShader:at.backgroundCube_vert,fragmentShader:at.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:at.cube_vert,fragmentShader:at.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:at.equirect_vert,fragmentShader:at.equirect_frag},distance:{uniforms:ln([Re.common,Re.displacementmap,{referencePosition:{value:new X},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:at.distance_vert,fragmentShader:at.distance_frag},shadow:{uniforms:ln([Re.lights,Re.fog,{color:{value:new lt(0)},opacity:{value:1}}]),vertexShader:at.shadow_vert,fragmentShader:at.shadow_frag}};Gn.physical={uniforms:ln([Gn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new rt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new rt},clearcoatNormalScale:{value:new Qe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new rt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new rt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new rt},sheen:{value:0},sheenColor:{value:new lt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new rt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new rt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new rt},transmissionSamplerSize:{value:new Qe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new rt},attenuationDistance:{value:0},attenuationColor:{value:new lt(0)},specularColor:{value:new lt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new rt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new rt},anisotropyVector:{value:new Qe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new rt}}]),vertexShader:at.meshphysical_vert,fragmentShader:at.meshphysical_frag};const Xs={r:0,b:0,g:0},zi=new Yn,fy=new Ot;function py(i,e,t,n,s,o){const c=new lt(0);let h=s===!0?0:1,f,d,p=null,g=0,_=null;function x(D){let F=D.isScene===!0?D.background:null;if(F&&F.isTexture){const I=D.backgroundBlurriness>0;F=e.get(F,I)}return F}function E(D){let F=!1;const I=x(D);I===null?S(c,h):I&&I.isColor&&(S(I,1),F=!0);const z=i.xr.getEnvironmentBlendMode();z==="additive"?t.buffers.color.setClear(0,0,0,1,o):z==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,o),(i.autoClear||F)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function T(D,F){const I=x(F);I&&(I.isCubeTexture||I.mapping===da)?(d===void 0&&(d=new Tn(new es(1,1,1),new Kn({name:"BackgroundCubeMaterial",uniforms:Mr(Gn.backgroundCube.uniforms),vertexShader:Gn.backgroundCube.vertexShader,fragmentShader:Gn.backgroundCube.fragmentShader,side:mn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(z,P,V){this.matrixWorld.copyPosition(V.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(d)),zi.copy(F.backgroundRotation),zi.x*=-1,zi.y*=-1,zi.z*=-1,I.isCubeTexture&&I.isRenderTargetTexture===!1&&(zi.y*=-1,zi.z*=-1),d.material.uniforms.envMap.value=I,d.material.uniforms.flipEnvMap.value=I.isCubeTexture&&I.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=F.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=F.backgroundIntensity,d.material.uniforms.backgroundRotation.value.setFromMatrix4(fy.makeRotationFromEuler(zi)),d.material.toneMapped=St.getTransfer(I.colorSpace)!==Ct,(p!==I||g!==I.version||_!==i.toneMapping)&&(d.material.needsUpdate=!0,p=I,g=I.version,_=i.toneMapping),d.layers.enableAll(),D.unshift(d,d.geometry,d.material,0,0,null)):I&&I.isTexture&&(f===void 0&&(f=new Tn(new ts(2,2),new Kn({name:"BackgroundMaterial",uniforms:Mr(Gn.background.uniforms),vertexShader:Gn.background.vertexShader,fragmentShader:Gn.background.fragmentShader,side:Ci,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),f.geometry.deleteAttribute("normal"),Object.defineProperty(f.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(f)),f.material.uniforms.t2D.value=I,f.material.uniforms.backgroundIntensity.value=F.backgroundIntensity,f.material.toneMapped=St.getTransfer(I.colorSpace)!==Ct,I.matrixAutoUpdate===!0&&I.updateMatrix(),f.material.uniforms.uvTransform.value.copy(I.matrix),(p!==I||g!==I.version||_!==i.toneMapping)&&(f.material.needsUpdate=!0,p=I,g=I.version,_=i.toneMapping),f.layers.enableAll(),D.unshift(f,f.geometry,f.material,0,0,null))}function S(D,F){D.getRGB(Xs,Ch(i)),t.buffers.color.setClear(Xs.r,Xs.g,Xs.b,F,o)}function y(){d!==void 0&&(d.geometry.dispose(),d.material.dispose(),d=void 0),f!==void 0&&(f.geometry.dispose(),f.material.dispose(),f=void 0)}return{getClearColor:function(){return c},setClearColor:function(D,F=1){c.set(D),h=F,S(c,h)},getClearAlpha:function(){return h},setClearAlpha:function(D){h=D,S(c,h)},render:E,addToRenderList:T,dispose:y}}function my(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=_(null);let o=s,c=!1;function h(B,Y,ee,K,ne){let Z=!1;const ie=g(B,K,ee,Y);o!==ie&&(o=ie,d(o.object)),Z=x(B,K,ee,ne),Z&&E(B,K,ee,ne),ne!==null&&e.update(ne,i.ELEMENT_ARRAY_BUFFER),(Z||c)&&(c=!1,I(B,Y,ee,K),ne!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(ne).buffer))}function f(){return i.createVertexArray()}function d(B){return i.bindVertexArray(B)}function p(B){return i.deleteVertexArray(B)}function g(B,Y,ee,K){const ne=K.wireframe===!0;let Z=n[Y.id];Z===void 0&&(Z={},n[Y.id]=Z);const ie=B.isInstancedMesh===!0?B.id:0;let pe=Z[ie];pe===void 0&&(pe={},Z[ie]=pe);let ve=pe[ee.id];ve===void 0&&(ve={},pe[ee.id]=ve);let De=ve[ne];return De===void 0&&(De=_(f()),ve[ne]=De),De}function _(B){const Y=[],ee=[],K=[];for(let ne=0;ne<t;ne++)Y[ne]=0,ee[ne]=0,K[ne]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:Y,enabledAttributes:ee,attributeDivisors:K,object:B,attributes:{},index:null}}function x(B,Y,ee,K){const ne=o.attributes,Z=Y.attributes;let ie=0;const pe=ee.getAttributes();for(const ve in pe)if(pe[ve].location>=0){const Ne=ne[ve];let Le=Z[ve];if(Le===void 0&&(ve==="instanceMatrix"&&B.instanceMatrix&&(Le=B.instanceMatrix),ve==="instanceColor"&&B.instanceColor&&(Le=B.instanceColor)),Ne===void 0||Ne.attribute!==Le||Le&&Ne.data!==Le.data)return!0;ie++}return o.attributesNum!==ie||o.index!==K}function E(B,Y,ee,K){const ne={},Z=Y.attributes;let ie=0;const pe=ee.getAttributes();for(const ve in pe)if(pe[ve].location>=0){let Ne=Z[ve];Ne===void 0&&(ve==="instanceMatrix"&&B.instanceMatrix&&(Ne=B.instanceMatrix),ve==="instanceColor"&&B.instanceColor&&(Ne=B.instanceColor));const Le={};Le.attribute=Ne,Ne&&Ne.data&&(Le.data=Ne.data),ne[ve]=Le,ie++}o.attributes=ne,o.attributesNum=ie,o.index=K}function T(){const B=o.newAttributes;for(let Y=0,ee=B.length;Y<ee;Y++)B[Y]=0}function S(B){y(B,0)}function y(B,Y){const ee=o.newAttributes,K=o.enabledAttributes,ne=o.attributeDivisors;ee[B]=1,K[B]===0&&(i.enableVertexAttribArray(B),K[B]=1),ne[B]!==Y&&(i.vertexAttribDivisor(B,Y),ne[B]=Y)}function D(){const B=o.newAttributes,Y=o.enabledAttributes;for(let ee=0,K=Y.length;ee<K;ee++)Y[ee]!==B[ee]&&(i.disableVertexAttribArray(ee),Y[ee]=0)}function F(B,Y,ee,K,ne,Z,ie){ie===!0?i.vertexAttribIPointer(B,Y,ee,ne,Z):i.vertexAttribPointer(B,Y,ee,K,ne,Z)}function I(B,Y,ee,K){T();const ne=K.attributes,Z=ee.getAttributes(),ie=Y.defaultAttributeValues;for(const pe in Z){const ve=Z[pe];if(ve.location>=0){let De=ne[pe];if(De===void 0&&(pe==="instanceMatrix"&&B.instanceMatrix&&(De=B.instanceMatrix),pe==="instanceColor"&&B.instanceColor&&(De=B.instanceColor)),De!==void 0){const Ne=De.normalized,Le=De.itemSize,Ke=e.get(De);if(Ke===void 0)continue;const et=Ke.buffer,ct=Ke.type,ce=Ke.bytesPerElement,ye=ct===i.INT||ct===i.UNSIGNED_INT||De.gpuType===bl;if(De.isInterleavedBufferAttribute){const se=De.data,Me=se.stride,We=De.offset;if(se.isInstancedInterleavedBuffer){for(let je=0;je<ve.locationSize;je++)y(ve.location+je,se.meshPerAttribute);B.isInstancedMesh!==!0&&K._maxInstanceCount===void 0&&(K._maxInstanceCount=se.meshPerAttribute*se.count)}else for(let je=0;je<ve.locationSize;je++)S(ve.location+je);i.bindBuffer(i.ARRAY_BUFFER,et);for(let je=0;je<ve.locationSize;je++)F(ve.location+je,Le/ve.locationSize,ct,Ne,Me*ce,(We+Le/ve.locationSize*je)*ce,ye)}else{if(De.isInstancedBufferAttribute){for(let se=0;se<ve.locationSize;se++)y(ve.location+se,De.meshPerAttribute);B.isInstancedMesh!==!0&&K._maxInstanceCount===void 0&&(K._maxInstanceCount=De.meshPerAttribute*De.count)}else for(let se=0;se<ve.locationSize;se++)S(ve.location+se);i.bindBuffer(i.ARRAY_BUFFER,et);for(let se=0;se<ve.locationSize;se++)F(ve.location+se,Le/ve.locationSize,ct,Ne,Le*ce,Le/ve.locationSize*se*ce,ye)}}else if(ie!==void 0){const Ne=ie[pe];if(Ne!==void 0)switch(Ne.length){case 2:i.vertexAttrib2fv(ve.location,Ne);break;case 3:i.vertexAttrib3fv(ve.location,Ne);break;case 4:i.vertexAttrib4fv(ve.location,Ne);break;default:i.vertexAttrib1fv(ve.location,Ne)}}}}D()}function z(){L();for(const B in n){const Y=n[B];for(const ee in Y){const K=Y[ee];for(const ne in K){const Z=K[ne];for(const ie in Z)p(Z[ie].object),delete Z[ie];delete K[ne]}}delete n[B]}}function P(B){if(n[B.id]===void 0)return;const Y=n[B.id];for(const ee in Y){const K=Y[ee];for(const ne in K){const Z=K[ne];for(const ie in Z)p(Z[ie].object),delete Z[ie];delete K[ne]}}delete n[B.id]}function V(B){for(const Y in n){const ee=n[Y];for(const K in ee){const ne=ee[K];if(ne[B.id]===void 0)continue;const Z=ne[B.id];for(const ie in Z)p(Z[ie].object),delete Z[ie];delete ne[B.id]}}}function C(B){for(const Y in n){const ee=n[Y],K=B.isInstancedMesh===!0?B.id:0,ne=ee[K];if(ne!==void 0){for(const Z in ne){const ie=ne[Z];for(const pe in ie)p(ie[pe].object),delete ie[pe];delete ne[Z]}delete ee[K],Object.keys(ee).length===0&&delete n[Y]}}}function L(){O(),c=!0,o!==s&&(o=s,d(o.object))}function O(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:h,reset:L,resetDefaultState:O,dispose:z,releaseStatesOfGeometry:P,releaseStatesOfObject:C,releaseStatesOfProgram:V,initAttributes:T,enableAttribute:S,disableUnusedAttributes:D}}function _y(i,e,t){let n;function s(d){n=d}function o(d,p){i.drawArrays(n,d,p),t.update(p,n,1)}function c(d,p,g){g!==0&&(i.drawArraysInstanced(n,d,p,g),t.update(p,n,g))}function h(d,p,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,d,0,p,0,g);let x=0;for(let E=0;E<g;E++)x+=p[E];t.update(x,n,1)}function f(d,p,g,_){if(g===0)return;const x=e.get("WEBGL_multi_draw");if(x===null)for(let E=0;E<d.length;E++)c(d[E],p[E],_[E]);else{x.multiDrawArraysInstancedWEBGL(n,d,0,p,0,_,0,g);let E=0;for(let T=0;T<g;T++)E+=p[T]*_[T];t.update(E,n,1)}}this.setMode=s,this.render=o,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=f}function gy(i,e,t,n){let s;function o(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const V=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(V.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function c(V){return!(V!==Fn&&n.convert(V)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function h(V){const C=V===hi&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(V!==vn&&n.convert(V)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&V!==Wn&&!C)}function f(V){if(V==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";V="mediump"}return V==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let d=t.precision!==void 0?t.precision:"highp";const p=f(d);p!==d&&(qe("WebGLRenderer:",d,"not supported, using",p,"instead."),d=p);const g=t.logarithmicDepthBuffer===!0,_=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),x=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),E=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),T=i.getParameter(i.MAX_TEXTURE_SIZE),S=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),y=i.getParameter(i.MAX_VERTEX_ATTRIBS),D=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),F=i.getParameter(i.MAX_VARYING_VECTORS),I=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),z=i.getParameter(i.MAX_SAMPLES),P=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:o,getMaxPrecision:f,textureFormatReadable:c,textureTypeReadable:h,precision:d,logarithmicDepthBuffer:g,reversedDepthBuffer:_,maxTextures:x,maxVertexTextures:E,maxTextureSize:T,maxCubemapSize:S,maxAttributes:y,maxVertexUniforms:D,maxVaryings:F,maxFragmentUniforms:I,maxSamples:z,samples:P}}function vy(i){const e=this;let t=null,n=0,s=!1,o=!1;const c=new si,h=new rt,f={value:null,needsUpdate:!1};this.uniform=f,this.numPlanes=0,this.numIntersection=0,this.init=function(g,_){const x=g.length!==0||_||n!==0||s;return s=_,n=g.length,x},this.beginShadows=function(){o=!0,p(null)},this.endShadows=function(){o=!1},this.setGlobalState=function(g,_){t=p(g,_,0)},this.setState=function(g,_,x){const E=g.clippingPlanes,T=g.clipIntersection,S=g.clipShadows,y=i.get(g);if(!s||E===null||E.length===0||o&&!S)o?p(null):d();else{const D=o?0:n,F=D*4;let I=y.clippingState||null;f.value=I,I=p(E,_,F,x);for(let z=0;z!==F;++z)I[z]=t[z];y.clippingState=I,this.numIntersection=T?this.numPlanes:0,this.numPlanes+=D}};function d(){f.value!==t&&(f.value=t,f.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function p(g,_,x,E){const T=g!==null?g.length:0;let S=null;if(T!==0){if(S=f.value,E!==!0||S===null){const y=x+T*4,D=_.matrixWorldInverse;h.getNormalMatrix(D),(S===null||S.length<y)&&(S=new Float32Array(y));for(let F=0,I=x;F!==T;++F,I+=4)c.copy(g[F]).applyMatrix4(D,h),c.normal.toArray(S,I),S[I+3]=c.constant}f.value=S,f.needsUpdate=!0}return e.numPlanes=T,e.numIntersection=0,S}}const bi=4,Eu=[.125,.215,.35,.446,.526,.582],Wi=20,xy=256,zr=new zl,Mu=new lt;let fo=null,po=0,mo=0,_o=!1;const yy=new X;class bu{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,n=.1,s=100,o={}){const{size:c=256,position:h=yy}=o;fo=this._renderer.getRenderTarget(),po=this._renderer.getActiveCubeFace(),mo=this._renderer.getActiveMipmapLevel(),_o=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(c);const f=this._allocateTargets();return f.depthBuffer=!0,this._sceneToCubeUV(e,n,s,f,h),t>0&&this._blur(f,0,0,t),this._applyPMREM(f),this._cleanup(f),f}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Au(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Tu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(fo,po,mo),this._renderer.xr.enabled=_o,e.scissorTest=!1,fr(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Yi||e.mapping===yr?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),fo=this._renderer.getRenderTarget(),po=this._renderer.getActiveCubeFace(),mo=this._renderer.getActiveMipmapLevel(),_o=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:sn,minFilter:sn,generateMipmaps:!1,type:hi,format:Fn,colorSpace:Er,depthBuffer:!1},s=wu(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=wu(e,t,n);const{_lodMax:o}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=Sy(o)),this._blurMaterial=My(o,e,t),this._ggxMaterial=Ey(o,e,t)}return s}_compileMaterial(e){const t=new Tn(new hn,e);this._renderer.compile(t,zr)}_sceneToCubeUV(e,t,n,s,o){const f=new wn(90,1,t,n),d=[1,-1,1,1,1,1],p=[1,1,1,-1,-1,-1],g=this._renderer,_=g.autoClear,x=g.toneMapping;g.getClearColor(Mu),g.toneMapping=Xn,g.autoClear=!1,g.state.buffers.depth.getReversed()&&(g.setRenderTarget(s),g.clearDepth(),g.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new Tn(new es,new ma({name:"PMREM.Background",side:mn,depthWrite:!1,depthTest:!1})));const T=this._backgroundBox,S=T.material;let y=!1;const D=e.background;D?D.isColor&&(S.color.copy(D),e.background=null,y=!0):(S.color.copy(Mu),y=!0);for(let F=0;F<6;F++){const I=F%3;I===0?(f.up.set(0,d[F],0),f.position.set(o.x,o.y,o.z),f.lookAt(o.x+p[F],o.y,o.z)):I===1?(f.up.set(0,0,d[F]),f.position.set(o.x,o.y,o.z),f.lookAt(o.x,o.y+p[F],o.z)):(f.up.set(0,d[F],0),f.position.set(o.x,o.y,o.z),f.lookAt(o.x,o.y,o.z+p[F]));const z=this._cubeSize;fr(s,I*z,F>2?z:0,z,z),g.setRenderTarget(s),y&&g.render(T,f),g.render(e,f)}g.toneMapping=x,g.autoClear=_,e.background=D}_textureToCubeUV(e,t){const n=this._renderer,s=e.mapping===Yi||e.mapping===yr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Au()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Tu());const o=s?this._cubemapMaterial:this._equirectMaterial,c=this._lodMeshes[0];c.material=o;const h=o.uniforms;h.envMap.value=e;const f=this._cubeSize;fr(t,0,0,3*f,2*f),n.setRenderTarget(t),n.render(c,zr)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const s=this._lodMeshes.length;for(let o=1;o<s;o++)this._applyGGXFilter(e,o-1,o);t.autoClear=n}_applyGGXFilter(e,t,n){const s=this._renderer,o=this._pingPongRenderTarget,c=this._ggxMaterial,h=this._lodMeshes[n];h.material=c;const f=c.uniforms,d=n/(this._lodMeshes.length-1),p=t/(this._lodMeshes.length-1),g=Math.sqrt(d*d-p*p),_=0+d*1.25,x=g*_,{_lodMax:E}=this,T=this._sizeLods[n],S=3*T*(n>E-bi?n-E+bi:0),y=4*(this._cubeSize-T);f.envMap.value=e.texture,f.roughness.value=x,f.mipInt.value=E-t,fr(o,S,y,3*T,2*T),s.setRenderTarget(o),s.render(h,zr),f.envMap.value=o.texture,f.roughness.value=0,f.mipInt.value=E-n,fr(e,S,y,3*T,2*T),s.setRenderTarget(e),s.render(h,zr)}_blur(e,t,n,s,o){const c=this._pingPongRenderTarget;this._halfBlur(e,c,t,n,s,"latitudinal",o),this._halfBlur(c,e,n,n,s,"longitudinal",o)}_halfBlur(e,t,n,s,o,c,h){const f=this._renderer,d=this._blurMaterial;c!=="latitudinal"&&c!=="longitudinal"&&yt("blur direction must be either latitudinal or longitudinal!");const p=3,g=this._lodMeshes[s];g.material=d;const _=d.uniforms,x=this._sizeLods[n]-1,E=isFinite(o)?Math.PI/(2*x):2*Math.PI/(2*Wi-1),T=o/E,S=isFinite(o)?1+Math.floor(p*T):Wi;S>Wi&&qe(`sigmaRadians, ${o}, is too large and will clip, as it requested ${S} samples when the maximum is set to ${Wi}`);const y=[];let D=0;for(let V=0;V<Wi;++V){const C=V/T,L=Math.exp(-C*C/2);y.push(L),V===0?D+=L:V<S&&(D+=2*L)}for(let V=0;V<y.length;V++)y[V]=y[V]/D;_.envMap.value=e.texture,_.samples.value=S,_.weights.value=y,_.latitudinal.value=c==="latitudinal",h&&(_.poleAxis.value=h);const{_lodMax:F}=this;_.dTheta.value=E,_.mipInt.value=F-n;const I=this._sizeLods[s],z=3*I*(s>F-bi?s-F+bi:0),P=4*(this._cubeSize-I);fr(t,z,P,3*I,2*I),f.setRenderTarget(t),f.render(g,zr)}}function Sy(i){const e=[],t=[],n=[];let s=i;const o=i-bi+1+Eu.length;for(let c=0;c<o;c++){const h=Math.pow(2,s);e.push(h);let f=1/h;c>i-bi?f=Eu[c-i+bi-1]:c===0&&(f=0),t.push(f);const d=1/(h-2),p=-d,g=1+d,_=[p,p,g,p,g,g,p,p,g,g,p,g],x=6,E=6,T=3,S=2,y=1,D=new Float32Array(T*E*x),F=new Float32Array(S*E*x),I=new Float32Array(y*E*x);for(let P=0;P<x;P++){const V=P%3*2/3-1,C=P>2?0:-1,L=[V,C,0,V+2/3,C,0,V+2/3,C+1,0,V,C,0,V+2/3,C+1,0,V,C+1,0];D.set(L,T*E*P),F.set(_,S*E*P);const O=[P,P,P,P,P,P];I.set(O,y*E*P)}const z=new hn;z.setAttribute("position",new xn(D,T)),z.setAttribute("uv",new xn(F,S)),z.setAttribute("faceIndex",new xn(I,y)),n.push(new Tn(z,null)),s>bi&&s--}return{lodMeshes:n,sizeLods:e,sigmas:t}}function wu(i,e,t){const n=new jn(i,e,t);return n.texture.mapping=da,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function fr(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function Ey(i,e,t){return new Kn({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:xy,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:_a(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:ci,depthTest:!1,depthWrite:!1})}function My(i,e,t){const n=new Float32Array(Wi),s=new X(0,1,0);return new Kn({name:"SphericalGaussianBlur",defines:{n:Wi,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:_a(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:ci,depthTest:!1,depthWrite:!1})}function Tu(){return new Kn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:_a(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:ci,depthTest:!1,depthWrite:!1})}function Au(){return new Kn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:_a(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ci,depthTest:!1,depthWrite:!1})}function _a(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}class Fh extends jn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Th(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new es(5,5,5),o=new Kn({name:"CubemapFromEquirect",uniforms:Mr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:mn,blending:ci});o.uniforms.tEquirect.value=t;const c=new Tn(s,o),h=t.minFilter;return t.minFilter===$i&&(t.minFilter=sn),new Av(1,10,this).update(e,c),t.minFilter=h,c.geometry.dispose(),c.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){const o=e.getRenderTarget();for(let c=0;c<6;c++)e.setRenderTarget(this,c),e.clear(t,n,s);e.setRenderTarget(o)}}function by(i){let e=new WeakMap,t=new WeakMap,n=null;function s(_,x=!1){return _==null?null:x?c(_):o(_)}function o(_){if(_&&_.isTexture){const x=_.mapping;if(x===Oa||x===ka)if(e.has(_)){const E=e.get(_).texture;return h(E,_.mapping)}else{const E=_.image;if(E&&E.height>0){const T=new Fh(E.height);return T.fromEquirectangularTexture(i,_),e.set(_,T),_.addEventListener("dispose",d),h(T.texture,_.mapping)}else return null}}return _}function c(_){if(_&&_.isTexture){const x=_.mapping,E=x===Oa||x===ka,T=x===Yi||x===yr;if(E||T){let S=t.get(_);const y=S!==void 0?S.texture.pmremVersion:0;if(_.isRenderTargetTexture&&_.pmremVersion!==y)return n===null&&(n=new bu(i)),S=E?n.fromEquirectangular(_,S):n.fromCubemap(_,S),S.texture.pmremVersion=_.pmremVersion,t.set(_,S),S.texture;if(S!==void 0)return S.texture;{const D=_.image;return E&&D&&D.height>0||T&&D&&f(D)?(n===null&&(n=new bu(i)),S=E?n.fromEquirectangular(_):n.fromCubemap(_),S.texture.pmremVersion=_.pmremVersion,t.set(_,S),_.addEventListener("dispose",p),S.texture):null}}}return _}function h(_,x){return x===Oa?_.mapping=Yi:x===ka&&(_.mapping=yr),_}function f(_){let x=0;const E=6;for(let T=0;T<E;T++)_[T]!==void 0&&x++;return x===E}function d(_){const x=_.target;x.removeEventListener("dispose",d);const E=e.get(x);E!==void 0&&(e.delete(x),E.dispose())}function p(_){const x=_.target;x.removeEventListener("dispose",p);const E=t.get(x);E!==void 0&&(t.delete(x),E.dispose())}function g(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:g}}function wy(i){const e={};function t(n){if(e[n]!==void 0)return e[n];const s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const s=t(n);return s===null&&aa("WebGLRenderer: "+n+" extension not supported."),s}}}function Ty(i,e,t,n){const s={},o=new WeakMap;function c(g){const _=g.target;_.index!==null&&e.remove(_.index);for(const E in _.attributes)e.remove(_.attributes[E]);_.removeEventListener("dispose",c),delete s[_.id];const x=o.get(_);x&&(e.remove(x),o.delete(_)),n.releaseStatesOfGeometry(_),_.isInstancedBufferGeometry===!0&&delete _._maxInstanceCount,t.memory.geometries--}function h(g,_){return s[_.id]===!0||(_.addEventListener("dispose",c),s[_.id]=!0,t.memory.geometries++),_}function f(g){const _=g.attributes;for(const x in _)e.update(_[x],i.ARRAY_BUFFER)}function d(g){const _=[],x=g.index,E=g.attributes.position;let T=0;if(E===void 0)return;if(x!==null){const D=x.array;T=x.version;for(let F=0,I=D.length;F<I;F+=3){const z=D[F+0],P=D[F+1],V=D[F+2];_.push(z,P,P,V,V,z)}}else{const D=E.array;T=E.version;for(let F=0,I=D.length/3-1;F<I;F+=3){const z=F+0,P=F+1,V=F+2;_.push(z,P,P,V,V,z)}}const S=new(E.count>=65535?bh:Mh)(_,1);S.version=T;const y=o.get(g);y&&e.remove(y),o.set(g,S)}function p(g){const _=o.get(g);if(_){const x=g.index;x!==null&&_.version<x.version&&d(g)}else d(g);return o.get(g)}return{get:h,update:f,getWireframeAttribute:p}}function Ay(i,e,t){let n;function s(_){n=_}let o,c;function h(_){o=_.type,c=_.bytesPerElement}function f(_,x){i.drawElements(n,x,o,_*c),t.update(x,n,1)}function d(_,x,E){E!==0&&(i.drawElementsInstanced(n,x,o,_*c,E),t.update(x,n,E))}function p(_,x,E){if(E===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,x,0,o,_,0,E);let S=0;for(let y=0;y<E;y++)S+=x[y];t.update(S,n,1)}function g(_,x,E,T){if(E===0)return;const S=e.get("WEBGL_multi_draw");if(S===null)for(let y=0;y<_.length;y++)d(_[y]/c,x[y],T[y]);else{S.multiDrawElementsInstancedWEBGL(n,x,0,o,_,0,T,0,E);let y=0;for(let D=0;D<E;D++)y+=x[D]*T[D];t.update(y,n,1)}}this.setMode=s,this.setIndex=h,this.render=f,this.renderInstances=d,this.renderMultiDraw=p,this.renderMultiDrawInstances=g}function Cy(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(o,c,h){switch(t.calls++,c){case i.TRIANGLES:t.triangles+=h*(o/3);break;case i.LINES:t.lines+=h*(o/2);break;case i.LINE_STRIP:t.lines+=h*(o-1);break;case i.LINE_LOOP:t.lines+=h*o;break;case i.POINTS:t.points+=h*o;break;default:yt("WebGLInfo: Unknown draw mode:",c);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Ry(i,e,t){const n=new WeakMap,s=new Bt;function o(c,h,f){const d=c.morphTargetInfluences,p=h.morphAttributes.position||h.morphAttributes.normal||h.morphAttributes.color,g=p!==void 0?p.length:0;let _=n.get(h);if(_===void 0||_.count!==g){let L=function(){V.dispose(),n.delete(h),h.removeEventListener("dispose",L)};_!==void 0&&_.texture.dispose();const x=h.morphAttributes.position!==void 0,E=h.morphAttributes.normal!==void 0,T=h.morphAttributes.color!==void 0,S=h.morphAttributes.position||[],y=h.morphAttributes.normal||[],D=h.morphAttributes.color||[];let F=0;x===!0&&(F=1),E===!0&&(F=2),T===!0&&(F=3);let I=h.attributes.position.count*F,z=1;I>e.maxTextureSize&&(z=Math.ceil(I/e.maxTextureSize),I=e.maxTextureSize);const P=new Float32Array(I*z*4*g),V=new Sh(P,I,z,g);V.type=Wn,V.needsUpdate=!0;const C=F*4;for(let O=0;O<g;O++){const B=S[O],Y=y[O],ee=D[O],K=I*z*4*O;for(let ne=0;ne<B.count;ne++){const Z=ne*C;x===!0&&(s.fromBufferAttribute(B,ne),P[K+Z+0]=s.x,P[K+Z+1]=s.y,P[K+Z+2]=s.z,P[K+Z+3]=0),E===!0&&(s.fromBufferAttribute(Y,ne),P[K+Z+4]=s.x,P[K+Z+5]=s.y,P[K+Z+6]=s.z,P[K+Z+7]=0),T===!0&&(s.fromBufferAttribute(ee,ne),P[K+Z+8]=s.x,P[K+Z+9]=s.y,P[K+Z+10]=s.z,P[K+Z+11]=ee.itemSize===4?s.w:1)}}_={count:g,texture:V,size:new Qe(I,z)},n.set(h,_),h.addEventListener("dispose",L)}if(c.isInstancedMesh===!0&&c.morphTexture!==null)f.getUniforms().setValue(i,"morphTexture",c.morphTexture,t);else{let x=0;for(let T=0;T<d.length;T++)x+=d[T];const E=h.morphTargetsRelative?1:1-x;f.getUniforms().setValue(i,"morphTargetBaseInfluence",E),f.getUniforms().setValue(i,"morphTargetInfluences",d)}f.getUniforms().setValue(i,"morphTargetsTexture",_.texture,t),f.getUniforms().setValue(i,"morphTargetsTextureSize",_.size)}return{update:o}}function Py(i,e,t,n,s){let o=new WeakMap;function c(d){const p=s.render.frame,g=d.geometry,_=e.get(d,g);if(o.get(_)!==p&&(e.update(_),o.set(_,p)),d.isInstancedMesh&&(d.hasEventListener("dispose",f)===!1&&d.addEventListener("dispose",f),o.get(d)!==p&&(t.update(d.instanceMatrix,i.ARRAY_BUFFER),d.instanceColor!==null&&t.update(d.instanceColor,i.ARRAY_BUFFER),o.set(d,p))),d.isSkinnedMesh){const x=d.skeleton;o.get(x)!==p&&(x.update(),o.set(x,p))}return _}function h(){o=new WeakMap}function f(d){const p=d.target;p.removeEventListener("dispose",f),n.releaseStatesOfObject(p),t.remove(p.instanceMatrix),p.instanceColor!==null&&t.remove(p.instanceColor)}return{update:c,dispose:h}}const Dy={[sh]:"LINEAR_TONE_MAPPING",[ah]:"REINHARD_TONE_MAPPING",[oh]:"CINEON_TONE_MAPPING",[Ml]:"ACES_FILMIC_TONE_MAPPING",[ch]:"AGX_TONE_MAPPING",[uh]:"NEUTRAL_TONE_MAPPING",[lh]:"CUSTOM_TONE_MAPPING"};function Ly(i,e,t,n,s){const o=new jn(e,t,{type:i,depthBuffer:n,stencilBuffer:s}),c=new jn(e,t,{type:hi,depthBuffer:!1,stencilBuffer:!1}),h=new hn;h.setAttribute("position",new qt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new qt([0,2,0,0,2,0],2));const f=new gv({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new Tn(h,f),p=new zl(-1,1,1,-1,0,1);let g=null,_=null,x=!1,E,T=null,S=[],y=!1;this.setSize=function(D,F){o.setSize(D,F),c.setSize(D,F);for(let I=0;I<S.length;I++){const z=S[I];z.setSize&&z.setSize(D,F)}},this.setEffects=function(D){S=D,y=S.length>0&&S[0].isRenderPass===!0;const F=o.width,I=o.height;for(let z=0;z<S.length;z++){const P=S[z];P.setSize&&P.setSize(F,I)}},this.begin=function(D,F){if(x||D.toneMapping===Xn&&S.length===0)return!1;if(T=F,F!==null){const I=F.width,z=F.height;(o.width!==I||o.height!==z)&&this.setSize(I,z)}return y===!1&&D.setRenderTarget(o),E=D.toneMapping,D.toneMapping=Xn,!0},this.hasRenderPass=function(){return y},this.end=function(D,F){D.toneMapping=E,x=!0;let I=o,z=c;for(let P=0;P<S.length;P++){const V=S[P];if(V.enabled!==!1&&(V.render(D,z,I,F),V.needsSwap!==!1)){const C=I;I=z,z=C}}if(g!==D.outputColorSpace||_!==D.toneMapping){g=D.outputColorSpace,_=D.toneMapping,f.defines={},St.getTransfer(g)===Ct&&(f.defines.SRGB_TRANSFER="");const P=Dy[_];P&&(f.defines[P]=""),f.needsUpdate=!0}f.uniforms.tDiffuse.value=I.texture,D.setRenderTarget(T),D.render(d,p),T=null,x=!1},this.isCompositing=function(){return x},this.dispose=function(){o.dispose(),c.dispose(),h.dispose(),f.dispose()}}const Ih=new un,gl=new Yr(1,1),Uh=new Sh,Nh=new jg,Oh=new Th,Cu=[],Ru=[],Pu=new Float32Array(16),Du=new Float32Array(9),Lu=new Float32Array(4);function wr(i,e,t){const n=i[0];if(n<=0||n>0)return i;const s=e*t;let o=Cu[s];if(o===void 0&&(o=new Float32Array(s),Cu[s]=o),e!==0){n.toArray(o,0);for(let c=1,h=0;c!==e;++c)h+=t,i[c].toArray(o,h)}return o}function Yt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Kt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function ga(i,e){let t=Ru[e];t===void 0&&(t=new Int32Array(e),Ru[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Fy(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Iy(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Yt(t,e))return;i.uniform2fv(this.addr,e),Kt(t,e)}}function Uy(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Yt(t,e))return;i.uniform3fv(this.addr,e),Kt(t,e)}}function Ny(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Yt(t,e))return;i.uniform4fv(this.addr,e),Kt(t,e)}}function Oy(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Yt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Kt(t,e)}else{if(Yt(t,n))return;Lu.set(n),i.uniformMatrix2fv(this.addr,!1,Lu),Kt(t,n)}}function ky(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Yt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Kt(t,e)}else{if(Yt(t,n))return;Du.set(n),i.uniformMatrix3fv(this.addr,!1,Du),Kt(t,n)}}function By(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Yt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Kt(t,e)}else{if(Yt(t,n))return;Pu.set(n),i.uniformMatrix4fv(this.addr,!1,Pu),Kt(t,n)}}function zy(i,e){const t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Vy(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Yt(t,e))return;i.uniform2iv(this.addr,e),Kt(t,e)}}function Hy(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Yt(t,e))return;i.uniform3iv(this.addr,e),Kt(t,e)}}function Gy(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Yt(t,e))return;i.uniform4iv(this.addr,e),Kt(t,e)}}function Wy(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function $y(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Yt(t,e))return;i.uniform2uiv(this.addr,e),Kt(t,e)}}function Xy(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Yt(t,e))return;i.uniform3uiv(this.addr,e),Kt(t,e)}}function jy(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Yt(t,e))return;i.uniform4uiv(this.addr,e),Kt(t,e)}}function qy(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let o;this.type===i.SAMPLER_2D_SHADOW?(gl.compareFunction=t.isReversedDepthBuffer()?Dl:Pl,o=gl):o=Ih,t.setTexture2D(e||o,s)}function Yy(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Nh,s)}function Ky(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||Oh,s)}function Zy(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Uh,s)}function Jy(i){switch(i){case 5126:return Fy;case 35664:return Iy;case 35665:return Uy;case 35666:return Ny;case 35674:return Oy;case 35675:return ky;case 35676:return By;case 5124:case 35670:return zy;case 35667:case 35671:return Vy;case 35668:case 35672:return Hy;case 35669:case 35673:return Gy;case 5125:return Wy;case 36294:return $y;case 36295:return Xy;case 36296:return jy;case 35678:case 36198:case 36298:case 36306:case 35682:return qy;case 35679:case 36299:case 36307:return Yy;case 35680:case 36300:case 36308:case 36293:return Ky;case 36289:case 36303:case 36311:case 36292:return Zy}}function Qy(i,e){i.uniform1fv(this.addr,e)}function eS(i,e){const t=wr(e,this.size,2);i.uniform2fv(this.addr,t)}function tS(i,e){const t=wr(e,this.size,3);i.uniform3fv(this.addr,t)}function nS(i,e){const t=wr(e,this.size,4);i.uniform4fv(this.addr,t)}function iS(i,e){const t=wr(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function rS(i,e){const t=wr(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function sS(i,e){const t=wr(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function aS(i,e){i.uniform1iv(this.addr,e)}function oS(i,e){i.uniform2iv(this.addr,e)}function lS(i,e){i.uniform3iv(this.addr,e)}function cS(i,e){i.uniform4iv(this.addr,e)}function uS(i,e){i.uniform1uiv(this.addr,e)}function hS(i,e){i.uniform2uiv(this.addr,e)}function dS(i,e){i.uniform3uiv(this.addr,e)}function fS(i,e){i.uniform4uiv(this.addr,e)}function pS(i,e,t){const n=this.cache,s=e.length,o=ga(t,s);Yt(n,o)||(i.uniform1iv(this.addr,o),Kt(n,o));let c;this.type===i.SAMPLER_2D_SHADOW?c=gl:c=Ih;for(let h=0;h!==s;++h)t.setTexture2D(e[h]||c,o[h])}function mS(i,e,t){const n=this.cache,s=e.length,o=ga(t,s);Yt(n,o)||(i.uniform1iv(this.addr,o),Kt(n,o));for(let c=0;c!==s;++c)t.setTexture3D(e[c]||Nh,o[c])}function _S(i,e,t){const n=this.cache,s=e.length,o=ga(t,s);Yt(n,o)||(i.uniform1iv(this.addr,o),Kt(n,o));for(let c=0;c!==s;++c)t.setTextureCube(e[c]||Oh,o[c])}function gS(i,e,t){const n=this.cache,s=e.length,o=ga(t,s);Yt(n,o)||(i.uniform1iv(this.addr,o),Kt(n,o));for(let c=0;c!==s;++c)t.setTexture2DArray(e[c]||Uh,o[c])}function vS(i){switch(i){case 5126:return Qy;case 35664:return eS;case 35665:return tS;case 35666:return nS;case 35674:return iS;case 35675:return rS;case 35676:return sS;case 5124:case 35670:return aS;case 35667:case 35671:return oS;case 35668:case 35672:return lS;case 35669:case 35673:return cS;case 5125:return uS;case 36294:return hS;case 36295:return dS;case 36296:return fS;case 35678:case 36198:case 36298:case 36306:case 35682:return pS;case 35679:case 36299:case 36307:return mS;case 35680:case 36300:case 36308:case 36293:return _S;case 36289:case 36303:case 36311:case 36292:return gS}}class xS{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Jy(t.type)}}class yS{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=vS(t.type)}}class SS{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const s=this.seq;for(let o=0,c=s.length;o!==c;++o){const h=s[o];h.setValue(e,t[h.id],n)}}}const go=/(\w+)(\])?(\[|\.)?/g;function Fu(i,e){i.seq.push(e),i.map[e.id]=e}function ES(i,e,t){const n=i.name,s=n.length;for(go.lastIndex=0;;){const o=go.exec(n),c=go.lastIndex;let h=o[1];const f=o[2]==="]",d=o[3];if(f&&(h=h|0),d===void 0||d==="["&&c+2===s){Fu(t,d===void 0?new xS(h,i,e):new yS(h,i,e));break}else{let g=t.map[h];g===void 0&&(g=new SS(h),Fu(t,g)),t=g}}}class na{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let c=0;c<n;++c){const h=e.getActiveUniform(t,c),f=e.getUniformLocation(t,h.name);ES(h,f,this)}const s=[],o=[];for(const c of this.seq)c.type===e.SAMPLER_2D_SHADOW||c.type===e.SAMPLER_CUBE_SHADOW||c.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(c):o.push(c);s.length>0&&(this.seq=s.concat(o))}setValue(e,t,n,s){const o=this.map[t];o!==void 0&&o.setValue(e,n,s)}setOptional(e,t,n){const s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let o=0,c=t.length;o!==c;++o){const h=t[o],f=n[h.id];f.needsUpdate!==!1&&h.setValue(e,f.value,s)}}static seqWithValue(e,t){const n=[];for(let s=0,o=e.length;s!==o;++s){const c=e[s];c.id in t&&n.push(c)}return n}}function Iu(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const MS=37297;let bS=0;function wS(i,e){const t=i.split(`
`),n=[],s=Math.max(e-6,0),o=Math.min(e+6,t.length);for(let c=s;c<o;c++){const h=c+1;n.push(`${h===e?">":" "} ${h}: ${t[c]}`)}return n.join(`
`)}const Uu=new rt;function TS(i){St._getMatrix(Uu,St.workingColorSpace,i);const e=`mat3( ${Uu.elements.map(t=>t.toFixed(4))} )`;switch(St.getTransfer(i)){case ra:return[e,"LinearTransferOETF"];case Ct:return[e,"sRGBTransferOETF"];default:return qe("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Nu(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),o=(i.getShaderInfoLog(e)||"").trim();if(n&&o==="")return"";const c=/ERROR: 0:(\d+)/.exec(o);if(c){const h=parseInt(c[1]);return t.toUpperCase()+`

`+o+`

`+wS(i.getShaderSource(e),h)}else return o}function AS(i,e){const t=TS(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}const CS={[sh]:"Linear",[ah]:"Reinhard",[oh]:"Cineon",[Ml]:"ACESFilmic",[ch]:"AgX",[uh]:"Neutral",[lh]:"Custom"};function RS(i,e){const t=CS[e];return t===void 0?(qe("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const js=new X;function PS(){St.getLuminanceCoefficients(js);const i=js.x.toFixed(4),e=js.y.toFixed(4),t=js.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function DS(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Gr).join(`
`)}function LS(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function FS(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const o=i.getActiveAttrib(e,s),c=o.name;let h=1;o.type===i.FLOAT_MAT2&&(h=2),o.type===i.FLOAT_MAT3&&(h=3),o.type===i.FLOAT_MAT4&&(h=4),t[c]={type:o.type,location:i.getAttribLocation(e,c),locationSize:h}}return t}function Gr(i){return i!==""}function Ou(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function ku(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const IS=/^[ \t]*#include +<([\w\d./]+)>/gm;function vl(i){return i.replace(IS,NS)}const US=new Map;function NS(i,e){let t=at[e];if(t===void 0){const n=US.get(e);if(n!==void 0)t=at[n],qe('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return vl(t)}const OS=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Bu(i){return i.replace(OS,kS)}function kS(i,e,t,n){let s="";for(let o=parseInt(e);o<parseInt(t);o++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+o+" ]").replace(/UNROLLED_LOOP_INDEX/g,o);return s}function zu(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}const BS={[Ks]:"SHADOWMAP_TYPE_PCF",[Hr]:"SHADOWMAP_TYPE_VSM"};function zS(i){return BS[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const VS={[Yi]:"ENVMAP_TYPE_CUBE",[yr]:"ENVMAP_TYPE_CUBE",[da]:"ENVMAP_TYPE_CUBE_UV"};function HS(i){return i.envMap===!1?"ENVMAP_TYPE_CUBE":VS[i.envMapMode]||"ENVMAP_TYPE_CUBE"}const GS={[yr]:"ENVMAP_MODE_REFRACTION"};function WS(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":GS[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}const $S={[rh]:"ENVMAP_BLENDING_MULTIPLY",[wg]:"ENVMAP_BLENDING_MIX",[Tg]:"ENVMAP_BLENDING_ADD"};function XS(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":$S[i.combine]||"ENVMAP_BLENDING_NONE"}function jS(i){const e=i.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function qS(i,e,t,n){const s=i.getContext(),o=t.defines;let c=t.vertexShader,h=t.fragmentShader;const f=zS(t),d=HS(t),p=WS(t),g=XS(t),_=jS(t),x=DS(t),E=LS(o),T=s.createProgram();let S,y,D=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(S=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,E].filter(Gr).join(`
`),S.length>0&&(S+=`
`),y=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,E].filter(Gr).join(`
`),y.length>0&&(y+=`
`)):(S=[zu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,E,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+p:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+f:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Gr).join(`
`),y=[zu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,E,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.envMap?"#define "+p:"",t.envMap?"#define "+g:"",_?"#define CUBEUV_TEXEL_WIDTH "+_.texelWidth:"",_?"#define CUBEUV_TEXEL_HEIGHT "+_.texelHeight:"",_?"#define CUBEUV_MAX_MIP "+_.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+f:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Xn?"#define TONE_MAPPING":"",t.toneMapping!==Xn?at.tonemapping_pars_fragment:"",t.toneMapping!==Xn?RS("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",at.colorspace_pars_fragment,AS("linearToOutputTexel",t.outputColorSpace),PS(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Gr).join(`
`)),c=vl(c),c=Ou(c,t),c=ku(c,t),h=vl(h),h=Ou(h,t),h=ku(h,t),c=Bu(c),h=Bu(h),t.isRawShaderMaterial!==!0&&(D=`#version 300 es
`,S=[x,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+S,y=["#define varying in",t.glslVersion===Hc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Hc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+y);const F=D+S+c,I=D+y+h,z=Iu(s,s.VERTEX_SHADER,F),P=Iu(s,s.FRAGMENT_SHADER,I);s.attachShader(T,z),s.attachShader(T,P),t.index0AttributeName!==void 0?s.bindAttribLocation(T,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(T,0,"position"),s.linkProgram(T);function V(B){if(i.debug.checkShaderErrors){const Y=s.getProgramInfoLog(T)||"",ee=s.getShaderInfoLog(z)||"",K=s.getShaderInfoLog(P)||"",ne=Y.trim(),Z=ee.trim(),ie=K.trim();let pe=!0,ve=!0;if(s.getProgramParameter(T,s.LINK_STATUS)===!1)if(pe=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,T,z,P);else{const De=Nu(s,z,"vertex"),Ne=Nu(s,P,"fragment");yt("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(T,s.VALIDATE_STATUS)+`

Material Name: `+B.name+`
Material Type: `+B.type+`

Program Info Log: `+ne+`
`+De+`
`+Ne)}else ne!==""?qe("WebGLProgram: Program Info Log:",ne):(Z===""||ie==="")&&(ve=!1);ve&&(B.diagnostics={runnable:pe,programLog:ne,vertexShader:{log:Z,prefix:S},fragmentShader:{log:ie,prefix:y}})}s.deleteShader(z),s.deleteShader(P),C=new na(s,T),L=FS(s,T)}let C;this.getUniforms=function(){return C===void 0&&V(this),C};let L;this.getAttributes=function(){return L===void 0&&V(this),L};let O=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return O===!1&&(O=s.getProgramParameter(T,MS)),O},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(T),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=bS++,this.cacheKey=e,this.usedTimes=1,this.program=T,this.vertexShader=z,this.fragmentShader=P,this}let YS=0;class KS{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),o=this._getShaderStage(n),c=this._getShaderCacheForMaterial(e);return c.has(s)===!1&&(c.add(s),s.usedTimes++),c.has(o)===!1&&(c.add(o),o.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new ZS(e),t.set(e,n)),n}}class ZS{constructor(e){this.id=YS++,this.code=e,this.usedTimes=0}}function JS(i,e,t,n,s,o){const c=new Fl,h=new KS,f=new Set,d=[],p=new Map,g=n.logarithmicDepthBuffer;let _=n.precision;const x={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function E(C){return f.add(C),C===0?"uv":`uv${C}`}function T(C,L,O,B,Y){const ee=B.fog,K=Y.geometry,ne=C.isMeshStandardMaterial||C.isMeshLambertMaterial||C.isMeshPhongMaterial?B.environment:null,Z=C.isMeshStandardMaterial||C.isMeshLambertMaterial&&!C.envMap||C.isMeshPhongMaterial&&!C.envMap,ie=e.get(C.envMap||ne,Z),pe=ie&&ie.mapping===da?ie.image.height:null,ve=x[C.type];C.precision!==null&&(_=n.getMaxPrecision(C.precision),_!==C.precision&&qe("WebGLProgram.getParameters:",C.precision,"not supported, using",_,"instead."));const De=K.morphAttributes.position||K.morphAttributes.normal||K.morphAttributes.color,Ne=De!==void 0?De.length:0;let Le=0;K.morphAttributes.position!==void 0&&(Le=1),K.morphAttributes.normal!==void 0&&(Le=2),K.morphAttributes.color!==void 0&&(Le=3);let Ke,et,ct,ce;if(ve){const ot=Gn[ve];Ke=ot.vertexShader,et=ot.fragmentShader}else Ke=C.vertexShader,et=C.fragmentShader,h.update(C),ct=h.getVertexShaderID(C),ce=h.getFragmentShaderID(C);const ye=i.getRenderTarget(),se=i.state.buffers.depth.getReversed(),Me=Y.isInstancedMesh===!0,We=Y.isBatchedMesh===!0,je=!!C.map,Tt=!!C.matcap,dt=!!ie,mt=!!C.aoMap,Mt=!!C.lightMap,tt=!!C.bumpMap,kt=!!C.normalMap,H=!!C.displacementMap,Pt=!!C.emissiveMap,ft=!!C.metalnessMap,gt=!!C.roughnessMap,Ue=C.anisotropy>0,U=C.clearcoat>0,b=C.dispersion>0,G=C.iridescence>0,ae=C.sheen>0,de=C.transmission>0,le=Ue&&!!C.anisotropyMap,Oe=U&&!!C.clearcoatMap,we=U&&!!C.clearcoatNormalMap,Ge=U&&!!C.clearcoatRoughnessMap,Xe=G&&!!C.iridescenceMap,xe=G&&!!C.iridescenceThicknessMap,Ee=ae&&!!C.sheenColorMap,ke=ae&&!!C.sheenRoughnessMap,Be=!!C.specularMap,Fe=!!C.specularColorMap,nt=!!C.specularIntensityMap,W=de&&!!C.transmissionMap,Te=de&&!!C.thicknessMap,Se=!!C.gradientMap,Pe=!!C.alphaMap,$=C.alphaTest>0,k=!!C.alphaHash,Ie=!!C.extensions;let Ye=Xn;C.toneMapped&&(ye===null||ye.isXRRenderTarget===!0)&&(Ye=i.toneMapping);const vt={shaderID:ve,shaderType:C.type,shaderName:C.name,vertexShader:Ke,fragmentShader:et,defines:C.defines,customVertexShaderID:ct,customFragmentShaderID:ce,isRawShaderMaterial:C.isRawShaderMaterial===!0,glslVersion:C.glslVersion,precision:_,batching:We,batchingColor:We&&Y._colorsTexture!==null,instancing:Me,instancingColor:Me&&Y.instanceColor!==null,instancingMorph:Me&&Y.morphTexture!==null,outputColorSpace:ye===null?i.outputColorSpace:ye.isXRRenderTarget===!0?ye.texture.colorSpace:Er,alphaToCoverage:!!C.alphaToCoverage,map:je,matcap:Tt,envMap:dt,envMapMode:dt&&ie.mapping,envMapCubeUVHeight:pe,aoMap:mt,lightMap:Mt,bumpMap:tt,normalMap:kt,displacementMap:H,emissiveMap:Pt,normalMapObjectSpace:kt&&C.normalMapType===Rg,normalMapTangentSpace:kt&&C.normalMapType===xh,metalnessMap:ft,roughnessMap:gt,anisotropy:Ue,anisotropyMap:le,clearcoat:U,clearcoatMap:Oe,clearcoatNormalMap:we,clearcoatRoughnessMap:Ge,dispersion:b,iridescence:G,iridescenceMap:Xe,iridescenceThicknessMap:xe,sheen:ae,sheenColorMap:Ee,sheenRoughnessMap:ke,specularMap:Be,specularColorMap:Fe,specularIntensityMap:nt,transmission:de,transmissionMap:W,thicknessMap:Te,gradientMap:Se,opaque:C.transparent===!1&&C.blending===gr&&C.alphaToCoverage===!1,alphaMap:Pe,alphaTest:$,alphaHash:k,combine:C.combine,mapUv:je&&E(C.map.channel),aoMapUv:mt&&E(C.aoMap.channel),lightMapUv:Mt&&E(C.lightMap.channel),bumpMapUv:tt&&E(C.bumpMap.channel),normalMapUv:kt&&E(C.normalMap.channel),displacementMapUv:H&&E(C.displacementMap.channel),emissiveMapUv:Pt&&E(C.emissiveMap.channel),metalnessMapUv:ft&&E(C.metalnessMap.channel),roughnessMapUv:gt&&E(C.roughnessMap.channel),anisotropyMapUv:le&&E(C.anisotropyMap.channel),clearcoatMapUv:Oe&&E(C.clearcoatMap.channel),clearcoatNormalMapUv:we&&E(C.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ge&&E(C.clearcoatRoughnessMap.channel),iridescenceMapUv:Xe&&E(C.iridescenceMap.channel),iridescenceThicknessMapUv:xe&&E(C.iridescenceThicknessMap.channel),sheenColorMapUv:Ee&&E(C.sheenColorMap.channel),sheenRoughnessMapUv:ke&&E(C.sheenRoughnessMap.channel),specularMapUv:Be&&E(C.specularMap.channel),specularColorMapUv:Fe&&E(C.specularColorMap.channel),specularIntensityMapUv:nt&&E(C.specularIntensityMap.channel),transmissionMapUv:W&&E(C.transmissionMap.channel),thicknessMapUv:Te&&E(C.thicknessMap.channel),alphaMapUv:Pe&&E(C.alphaMap.channel),vertexTangents:!!K.attributes.tangent&&(kt||Ue),vertexColors:C.vertexColors,vertexAlphas:C.vertexColors===!0&&!!K.attributes.color&&K.attributes.color.itemSize===4,pointsUvs:Y.isPoints===!0&&!!K.attributes.uv&&(je||Pe),fog:!!ee,useFog:C.fog===!0,fogExp2:!!ee&&ee.isFogExp2,flatShading:C.wireframe===!1&&(C.flatShading===!0||K.attributes.normal===void 0&&kt===!1&&(C.isMeshLambertMaterial||C.isMeshPhongMaterial||C.isMeshStandardMaterial||C.isMeshPhysicalMaterial)),sizeAttenuation:C.sizeAttenuation===!0,logarithmicDepthBuffer:g,reversedDepthBuffer:se,skinning:Y.isSkinnedMesh===!0,morphTargets:K.morphAttributes.position!==void 0,morphNormals:K.morphAttributes.normal!==void 0,morphColors:K.morphAttributes.color!==void 0,morphTargetsCount:Ne,morphTextureStride:Le,numDirLights:L.directional.length,numPointLights:L.point.length,numSpotLights:L.spot.length,numSpotLightMaps:L.spotLightMap.length,numRectAreaLights:L.rectArea.length,numHemiLights:L.hemi.length,numDirLightShadows:L.directionalShadowMap.length,numPointLightShadows:L.pointShadowMap.length,numSpotLightShadows:L.spotShadowMap.length,numSpotLightShadowsWithMaps:L.numSpotLightShadowsWithMaps,numLightProbes:L.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:C.dithering,shadowMapEnabled:i.shadowMap.enabled&&O.length>0,shadowMapType:i.shadowMap.type,toneMapping:Ye,decodeVideoTexture:je&&C.map.isVideoTexture===!0&&St.getTransfer(C.map.colorSpace)===Ct,decodeVideoTextureEmissive:Pt&&C.emissiveMap.isVideoTexture===!0&&St.getTransfer(C.emissiveMap.colorSpace)===Ct,premultipliedAlpha:C.premultipliedAlpha,doubleSided:C.side===ai,flipSided:C.side===mn,useDepthPacking:C.depthPacking>=0,depthPacking:C.depthPacking||0,index0AttributeName:C.index0AttributeName,extensionClipCullDistance:Ie&&C.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ie&&C.extensions.multiDraw===!0||We)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:C.customProgramCacheKey()};return vt.vertexUv1s=f.has(1),vt.vertexUv2s=f.has(2),vt.vertexUv3s=f.has(3),f.clear(),vt}function S(C){const L=[];if(C.shaderID?L.push(C.shaderID):(L.push(C.customVertexShaderID),L.push(C.customFragmentShaderID)),C.defines!==void 0)for(const O in C.defines)L.push(O),L.push(C.defines[O]);return C.isRawShaderMaterial===!1&&(y(L,C),D(L,C),L.push(i.outputColorSpace)),L.push(C.customProgramCacheKey),L.join()}function y(C,L){C.push(L.precision),C.push(L.outputColorSpace),C.push(L.envMapMode),C.push(L.envMapCubeUVHeight),C.push(L.mapUv),C.push(L.alphaMapUv),C.push(L.lightMapUv),C.push(L.aoMapUv),C.push(L.bumpMapUv),C.push(L.normalMapUv),C.push(L.displacementMapUv),C.push(L.emissiveMapUv),C.push(L.metalnessMapUv),C.push(L.roughnessMapUv),C.push(L.anisotropyMapUv),C.push(L.clearcoatMapUv),C.push(L.clearcoatNormalMapUv),C.push(L.clearcoatRoughnessMapUv),C.push(L.iridescenceMapUv),C.push(L.iridescenceThicknessMapUv),C.push(L.sheenColorMapUv),C.push(L.sheenRoughnessMapUv),C.push(L.specularMapUv),C.push(L.specularColorMapUv),C.push(L.specularIntensityMapUv),C.push(L.transmissionMapUv),C.push(L.thicknessMapUv),C.push(L.combine),C.push(L.fogExp2),C.push(L.sizeAttenuation),C.push(L.morphTargetsCount),C.push(L.morphAttributeCount),C.push(L.numDirLights),C.push(L.numPointLights),C.push(L.numSpotLights),C.push(L.numSpotLightMaps),C.push(L.numHemiLights),C.push(L.numRectAreaLights),C.push(L.numDirLightShadows),C.push(L.numPointLightShadows),C.push(L.numSpotLightShadows),C.push(L.numSpotLightShadowsWithMaps),C.push(L.numLightProbes),C.push(L.shadowMapType),C.push(L.toneMapping),C.push(L.numClippingPlanes),C.push(L.numClipIntersection),C.push(L.depthPacking)}function D(C,L){c.disableAll(),L.instancing&&c.enable(0),L.instancingColor&&c.enable(1),L.instancingMorph&&c.enable(2),L.matcap&&c.enable(3),L.envMap&&c.enable(4),L.normalMapObjectSpace&&c.enable(5),L.normalMapTangentSpace&&c.enable(6),L.clearcoat&&c.enable(7),L.iridescence&&c.enable(8),L.alphaTest&&c.enable(9),L.vertexColors&&c.enable(10),L.vertexAlphas&&c.enable(11),L.vertexUv1s&&c.enable(12),L.vertexUv2s&&c.enable(13),L.vertexUv3s&&c.enable(14),L.vertexTangents&&c.enable(15),L.anisotropy&&c.enable(16),L.alphaHash&&c.enable(17),L.batching&&c.enable(18),L.dispersion&&c.enable(19),L.batchingColor&&c.enable(20),L.gradientMap&&c.enable(21),C.push(c.mask),c.disableAll(),L.fog&&c.enable(0),L.useFog&&c.enable(1),L.flatShading&&c.enable(2),L.logarithmicDepthBuffer&&c.enable(3),L.reversedDepthBuffer&&c.enable(4),L.skinning&&c.enable(5),L.morphTargets&&c.enable(6),L.morphNormals&&c.enable(7),L.morphColors&&c.enable(8),L.premultipliedAlpha&&c.enable(9),L.shadowMapEnabled&&c.enable(10),L.doubleSided&&c.enable(11),L.flipSided&&c.enable(12),L.useDepthPacking&&c.enable(13),L.dithering&&c.enable(14),L.transmission&&c.enable(15),L.sheen&&c.enable(16),L.opaque&&c.enable(17),L.pointsUvs&&c.enable(18),L.decodeVideoTexture&&c.enable(19),L.decodeVideoTextureEmissive&&c.enable(20),L.alphaToCoverage&&c.enable(21),C.push(c.mask)}function F(C){const L=x[C.type];let O;if(L){const B=Gn[L];O=pv.clone(B.uniforms)}else O=C.uniforms;return O}function I(C,L){let O=p.get(L);return O!==void 0?++O.usedTimes:(O=new qS(i,L,C,s),d.push(O),p.set(L,O)),O}function z(C){if(--C.usedTimes===0){const L=d.indexOf(C);d[L]=d[d.length-1],d.pop(),p.delete(C.cacheKey),C.destroy()}}function P(C){h.remove(C)}function V(){h.dispose()}return{getParameters:T,getProgramCacheKey:S,getUniforms:F,acquireProgram:I,releaseProgram:z,releaseShaderCache:P,programs:d,dispose:V}}function QS(){let i=new WeakMap;function e(c){return i.has(c)}function t(c){let h=i.get(c);return h===void 0&&(h={},i.set(c,h)),h}function n(c){i.delete(c)}function s(c,h,f){i.get(c)[h]=f}function o(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:o}}function eE(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function Vu(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Hu(){const i=[];let e=0;const t=[],n=[],s=[];function o(){e=0,t.length=0,n.length=0,s.length=0}function c(_){let x=0;return _.isInstancedMesh&&(x+=2),_.isSkinnedMesh&&(x+=1),x}function h(_,x,E,T,S,y){let D=i[e];return D===void 0?(D={id:_.id,object:_,geometry:x,material:E,materialVariant:c(_),groupOrder:T,renderOrder:_.renderOrder,z:S,group:y},i[e]=D):(D.id=_.id,D.object=_,D.geometry=x,D.material=E,D.materialVariant=c(_),D.groupOrder=T,D.renderOrder=_.renderOrder,D.z=S,D.group=y),e++,D}function f(_,x,E,T,S,y){const D=h(_,x,E,T,S,y);E.transmission>0?n.push(D):E.transparent===!0?s.push(D):t.push(D)}function d(_,x,E,T,S,y){const D=h(_,x,E,T,S,y);E.transmission>0?n.unshift(D):E.transparent===!0?s.unshift(D):t.unshift(D)}function p(_,x){t.length>1&&t.sort(_||eE),n.length>1&&n.sort(x||Vu),s.length>1&&s.sort(x||Vu)}function g(){for(let _=e,x=i.length;_<x;_++){const E=i[_];if(E.id===null)break;E.id=null,E.object=null,E.geometry=null,E.material=null,E.group=null}}return{opaque:t,transmissive:n,transparent:s,init:o,push:f,unshift:d,finish:g,sort:p}}function tE(){let i=new WeakMap;function e(n,s){const o=i.get(n);let c;return o===void 0?(c=new Hu,i.set(n,[c])):s>=o.length?(c=new Hu,o.push(c)):c=o[s],c}function t(){i=new WeakMap}return{get:e,dispose:t}}function nE(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new X,color:new lt};break;case"SpotLight":t={position:new X,direction:new X,color:new lt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new X,color:new lt,distance:0,decay:0};break;case"HemisphereLight":t={direction:new X,skyColor:new lt,groundColor:new lt};break;case"RectAreaLight":t={color:new lt,position:new X,halfWidth:new X,halfHeight:new X};break}return i[e.id]=t,t}}}function iE(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Qe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Qe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Qe,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let rE=0;function sE(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function aE(i){const e=new nE,t=iE(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let d=0;d<9;d++)n.probe.push(new X);const s=new X,o=new Ot,c=new Ot;function h(d){let p=0,g=0,_=0;for(let L=0;L<9;L++)n.probe[L].set(0,0,0);let x=0,E=0,T=0,S=0,y=0,D=0,F=0,I=0,z=0,P=0,V=0;d.sort(sE);for(let L=0,O=d.length;L<O;L++){const B=d[L],Y=B.color,ee=B.intensity,K=B.distance;let ne=null;if(B.shadow&&B.shadow.map&&(B.shadow.map.texture.format===Sr?ne=B.shadow.map.texture:ne=B.shadow.map.depthTexture||B.shadow.map.texture),B.isAmbientLight)p+=Y.r*ee,g+=Y.g*ee,_+=Y.b*ee;else if(B.isLightProbe){for(let Z=0;Z<9;Z++)n.probe[Z].addScaledVector(B.sh.coefficients[Z],ee);V++}else if(B.isDirectionalLight){const Z=e.get(B);if(Z.color.copy(B.color).multiplyScalar(B.intensity),B.castShadow){const ie=B.shadow,pe=t.get(B);pe.shadowIntensity=ie.intensity,pe.shadowBias=ie.bias,pe.shadowNormalBias=ie.normalBias,pe.shadowRadius=ie.radius,pe.shadowMapSize=ie.mapSize,n.directionalShadow[x]=pe,n.directionalShadowMap[x]=ne,n.directionalShadowMatrix[x]=B.shadow.matrix,D++}n.directional[x]=Z,x++}else if(B.isSpotLight){const Z=e.get(B);Z.position.setFromMatrixPosition(B.matrixWorld),Z.color.copy(Y).multiplyScalar(ee),Z.distance=K,Z.coneCos=Math.cos(B.angle),Z.penumbraCos=Math.cos(B.angle*(1-B.penumbra)),Z.decay=B.decay,n.spot[T]=Z;const ie=B.shadow;if(B.map&&(n.spotLightMap[z]=B.map,z++,ie.updateMatrices(B),B.castShadow&&P++),n.spotLightMatrix[T]=ie.matrix,B.castShadow){const pe=t.get(B);pe.shadowIntensity=ie.intensity,pe.shadowBias=ie.bias,pe.shadowNormalBias=ie.normalBias,pe.shadowRadius=ie.radius,pe.shadowMapSize=ie.mapSize,n.spotShadow[T]=pe,n.spotShadowMap[T]=ne,I++}T++}else if(B.isRectAreaLight){const Z=e.get(B);Z.color.copy(Y).multiplyScalar(ee),Z.halfWidth.set(B.width*.5,0,0),Z.halfHeight.set(0,B.height*.5,0),n.rectArea[S]=Z,S++}else if(B.isPointLight){const Z=e.get(B);if(Z.color.copy(B.color).multiplyScalar(B.intensity),Z.distance=B.distance,Z.decay=B.decay,B.castShadow){const ie=B.shadow,pe=t.get(B);pe.shadowIntensity=ie.intensity,pe.shadowBias=ie.bias,pe.shadowNormalBias=ie.normalBias,pe.shadowRadius=ie.radius,pe.shadowMapSize=ie.mapSize,pe.shadowCameraNear=ie.camera.near,pe.shadowCameraFar=ie.camera.far,n.pointShadow[E]=pe,n.pointShadowMap[E]=ne,n.pointShadowMatrix[E]=B.shadow.matrix,F++}n.point[E]=Z,E++}else if(B.isHemisphereLight){const Z=e.get(B);Z.skyColor.copy(B.color).multiplyScalar(ee),Z.groundColor.copy(B.groundColor).multiplyScalar(ee),n.hemi[y]=Z,y++}}S>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Re.LTC_FLOAT_1,n.rectAreaLTC2=Re.LTC_FLOAT_2):(n.rectAreaLTC1=Re.LTC_HALF_1,n.rectAreaLTC2=Re.LTC_HALF_2)),n.ambient[0]=p,n.ambient[1]=g,n.ambient[2]=_;const C=n.hash;(C.directionalLength!==x||C.pointLength!==E||C.spotLength!==T||C.rectAreaLength!==S||C.hemiLength!==y||C.numDirectionalShadows!==D||C.numPointShadows!==F||C.numSpotShadows!==I||C.numSpotMaps!==z||C.numLightProbes!==V)&&(n.directional.length=x,n.spot.length=T,n.rectArea.length=S,n.point.length=E,n.hemi.length=y,n.directionalShadow.length=D,n.directionalShadowMap.length=D,n.pointShadow.length=F,n.pointShadowMap.length=F,n.spotShadow.length=I,n.spotShadowMap.length=I,n.directionalShadowMatrix.length=D,n.pointShadowMatrix.length=F,n.spotLightMatrix.length=I+z-P,n.spotLightMap.length=z,n.numSpotLightShadowsWithMaps=P,n.numLightProbes=V,C.directionalLength=x,C.pointLength=E,C.spotLength=T,C.rectAreaLength=S,C.hemiLength=y,C.numDirectionalShadows=D,C.numPointShadows=F,C.numSpotShadows=I,C.numSpotMaps=z,C.numLightProbes=V,n.version=rE++)}function f(d,p){let g=0,_=0,x=0,E=0,T=0;const S=p.matrixWorldInverse;for(let y=0,D=d.length;y<D;y++){const F=d[y];if(F.isDirectionalLight){const I=n.directional[g];I.direction.setFromMatrixPosition(F.matrixWorld),s.setFromMatrixPosition(F.target.matrixWorld),I.direction.sub(s),I.direction.transformDirection(S),g++}else if(F.isSpotLight){const I=n.spot[x];I.position.setFromMatrixPosition(F.matrixWorld),I.position.applyMatrix4(S),I.direction.setFromMatrixPosition(F.matrixWorld),s.setFromMatrixPosition(F.target.matrixWorld),I.direction.sub(s),I.direction.transformDirection(S),x++}else if(F.isRectAreaLight){const I=n.rectArea[E];I.position.setFromMatrixPosition(F.matrixWorld),I.position.applyMatrix4(S),c.identity(),o.copy(F.matrixWorld),o.premultiply(S),c.extractRotation(o),I.halfWidth.set(F.width*.5,0,0),I.halfHeight.set(0,F.height*.5,0),I.halfWidth.applyMatrix4(c),I.halfHeight.applyMatrix4(c),E++}else if(F.isPointLight){const I=n.point[_];I.position.setFromMatrixPosition(F.matrixWorld),I.position.applyMatrix4(S),_++}else if(F.isHemisphereLight){const I=n.hemi[T];I.direction.setFromMatrixPosition(F.matrixWorld),I.direction.transformDirection(S),T++}}}return{setup:h,setupView:f,state:n}}function Gu(i){const e=new aE(i),t=[],n=[];function s(p){d.camera=p,t.length=0,n.length=0}function o(p){t.push(p)}function c(p){n.push(p)}function h(){e.setup(t)}function f(p){e.setupView(t,p)}const d={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:d,setupLights:h,setupLightsView:f,pushLight:o,pushShadow:c}}function oE(i){let e=new WeakMap;function t(s,o=0){const c=e.get(s);let h;return c===void 0?(h=new Gu(i),e.set(s,[h])):o>=c.length?(h=new Gu(i),c.push(h)):h=c[o],h}function n(){e=new WeakMap}return{get:t,dispose:n}}const lE=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,cE=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,uE=[new X(1,0,0),new X(-1,0,0),new X(0,1,0),new X(0,-1,0),new X(0,0,1),new X(0,0,-1)],hE=[new X(0,-1,0),new X(0,-1,0),new X(0,0,1),new X(0,0,-1),new X(0,-1,0),new X(0,-1,0)],Wu=new Ot,Vr=new X,vo=new X;function dE(i,e,t){let n=new Ul;const s=new Qe,o=new Qe,c=new Bt,h=new vv,f=new xv,d={},p=t.maxTextureSize,g={[Ci]:mn,[mn]:Ci,[ai]:ai},_=new Kn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Qe},radius:{value:4}},vertexShader:lE,fragmentShader:cE}),x=_.clone();x.defines.HORIZONTAL_PASS=1;const E=new hn;E.setAttribute("position",new xn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const T=new Tn(E,_),S=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ks;let y=this.type;this.render=function(P,V,C){if(S.enabled===!1||S.autoUpdate===!1&&S.needsUpdate===!1||P.length===0)return;this.type===ih&&(qe("WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead."),this.type=Ks);const L=i.getRenderTarget(),O=i.getActiveCubeFace(),B=i.getActiveMipmapLevel(),Y=i.state;Y.setBlending(ci),Y.buffers.depth.getReversed()===!0?Y.buffers.color.setClear(0,0,0,0):Y.buffers.color.setClear(1,1,1,1),Y.buffers.depth.setTest(!0),Y.setScissorTest(!1);const ee=y!==this.type;ee&&V.traverse(function(K){K.material&&(Array.isArray(K.material)?K.material.forEach(ne=>ne.needsUpdate=!0):K.material.needsUpdate=!0)});for(let K=0,ne=P.length;K<ne;K++){const Z=P[K],ie=Z.shadow;if(ie===void 0){qe("WebGLShadowMap:",Z,"has no shadow.");continue}if(ie.autoUpdate===!1&&ie.needsUpdate===!1)continue;s.copy(ie.mapSize);const pe=ie.getFrameExtents();s.multiply(pe),o.copy(ie.mapSize),(s.x>p||s.y>p)&&(s.x>p&&(o.x=Math.floor(p/pe.x),s.x=o.x*pe.x,ie.mapSize.x=o.x),s.y>p&&(o.y=Math.floor(p/pe.y),s.y=o.y*pe.y,ie.mapSize.y=o.y));const ve=i.state.buffers.depth.getReversed();if(ie.camera._reversedDepth=ve,ie.map===null||ee===!0){if(ie.map!==null&&(ie.map.depthTexture!==null&&(ie.map.depthTexture.dispose(),ie.map.depthTexture=null),ie.map.dispose()),this.type===Hr){if(Z.isPointLight){qe("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}ie.map=new jn(s.x,s.y,{format:Sr,type:hi,minFilter:sn,magFilter:sn,generateMipmaps:!1}),ie.map.texture.name=Z.name+".shadowMap",ie.map.depthTexture=new Yr(s.x,s.y,Wn),ie.map.depthTexture.name=Z.name+".shadowMapDepth",ie.map.depthTexture.format=di,ie.map.depthTexture.compareFunction=null,ie.map.depthTexture.minFilter=en,ie.map.depthTexture.magFilter=en}else Z.isPointLight?(ie.map=new Fh(s.x),ie.map.depthTexture=new dv(s.x,qn)):(ie.map=new jn(s.x,s.y),ie.map.depthTexture=new Yr(s.x,s.y,qn)),ie.map.depthTexture.name=Z.name+".shadowMap",ie.map.depthTexture.format=di,this.type===Ks?(ie.map.depthTexture.compareFunction=ve?Dl:Pl,ie.map.depthTexture.minFilter=sn,ie.map.depthTexture.magFilter=sn):(ie.map.depthTexture.compareFunction=null,ie.map.depthTexture.minFilter=en,ie.map.depthTexture.magFilter=en);ie.camera.updateProjectionMatrix()}const De=ie.map.isWebGLCubeRenderTarget?6:1;for(let Ne=0;Ne<De;Ne++){if(ie.map.isWebGLCubeRenderTarget)i.setRenderTarget(ie.map,Ne),i.clear();else{Ne===0&&(i.setRenderTarget(ie.map),i.clear());const Le=ie.getViewport(Ne);c.set(o.x*Le.x,o.y*Le.y,o.x*Le.z,o.y*Le.w),Y.viewport(c)}if(Z.isPointLight){const Le=ie.camera,Ke=ie.matrix,et=Z.distance||Le.far;et!==Le.far&&(Le.far=et,Le.updateProjectionMatrix()),Vr.setFromMatrixPosition(Z.matrixWorld),Le.position.copy(Vr),vo.copy(Le.position),vo.add(uE[Ne]),Le.up.copy(hE[Ne]),Le.lookAt(vo),Le.updateMatrixWorld(),Ke.makeTranslation(-Vr.x,-Vr.y,-Vr.z),Wu.multiplyMatrices(Le.projectionMatrix,Le.matrixWorldInverse),ie._frustum.setFromProjectionMatrix(Wu,Le.coordinateSystem,Le.reversedDepth)}else ie.updateMatrices(Z);n=ie.getFrustum(),I(V,C,ie.camera,Z,this.type)}ie.isPointLightShadow!==!0&&this.type===Hr&&D(ie,C),ie.needsUpdate=!1}y=this.type,S.needsUpdate=!1,i.setRenderTarget(L,O,B)};function D(P,V){const C=e.update(T);_.defines.VSM_SAMPLES!==P.blurSamples&&(_.defines.VSM_SAMPLES=P.blurSamples,x.defines.VSM_SAMPLES=P.blurSamples,_.needsUpdate=!0,x.needsUpdate=!0),P.mapPass===null&&(P.mapPass=new jn(s.x,s.y,{format:Sr,type:hi})),_.uniforms.shadow_pass.value=P.map.depthTexture,_.uniforms.resolution.value=P.mapSize,_.uniforms.radius.value=P.radius,i.setRenderTarget(P.mapPass),i.clear(),i.renderBufferDirect(V,null,C,_,T,null),x.uniforms.shadow_pass.value=P.mapPass.texture,x.uniforms.resolution.value=P.mapSize,x.uniforms.radius.value=P.radius,i.setRenderTarget(P.map),i.clear(),i.renderBufferDirect(V,null,C,x,T,null)}function F(P,V,C,L){let O=null;const B=C.isPointLight===!0?P.customDistanceMaterial:P.customDepthMaterial;if(B!==void 0)O=B;else if(O=C.isPointLight===!0?f:h,i.localClippingEnabled&&V.clipShadows===!0&&Array.isArray(V.clippingPlanes)&&V.clippingPlanes.length!==0||V.displacementMap&&V.displacementScale!==0||V.alphaMap&&V.alphaTest>0||V.map&&V.alphaTest>0||V.alphaToCoverage===!0){const Y=O.uuid,ee=V.uuid;let K=d[Y];K===void 0&&(K={},d[Y]=K);let ne=K[ee];ne===void 0&&(ne=O.clone(),K[ee]=ne,V.addEventListener("dispose",z)),O=ne}if(O.visible=V.visible,O.wireframe=V.wireframe,L===Hr?O.side=V.shadowSide!==null?V.shadowSide:V.side:O.side=V.shadowSide!==null?V.shadowSide:g[V.side],O.alphaMap=V.alphaMap,O.alphaTest=V.alphaToCoverage===!0?.5:V.alphaTest,O.map=V.map,O.clipShadows=V.clipShadows,O.clippingPlanes=V.clippingPlanes,O.clipIntersection=V.clipIntersection,O.displacementMap=V.displacementMap,O.displacementScale=V.displacementScale,O.displacementBias=V.displacementBias,O.wireframeLinewidth=V.wireframeLinewidth,O.linewidth=V.linewidth,C.isPointLight===!0&&O.isMeshDistanceMaterial===!0){const Y=i.properties.get(O);Y.light=C}return O}function I(P,V,C,L,O){if(P.visible===!1)return;if(P.layers.test(V.layers)&&(P.isMesh||P.isLine||P.isPoints)&&(P.castShadow||P.receiveShadow&&O===Hr)&&(!P.frustumCulled||n.intersectsObject(P))){P.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,P.matrixWorld);const ee=e.update(P),K=P.material;if(Array.isArray(K)){const ne=ee.groups;for(let Z=0,ie=ne.length;Z<ie;Z++){const pe=ne[Z],ve=K[pe.materialIndex];if(ve&&ve.visible){const De=F(P,ve,L,O);P.onBeforeShadow(i,P,V,C,ee,De,pe),i.renderBufferDirect(C,null,ee,De,P,pe),P.onAfterShadow(i,P,V,C,ee,De,pe)}}}else if(K.visible){const ne=F(P,K,L,O);P.onBeforeShadow(i,P,V,C,ee,ne,null),i.renderBufferDirect(C,null,ee,ne,P,null),P.onAfterShadow(i,P,V,C,ee,ne,null)}}const Y=P.children;for(let ee=0,K=Y.length;ee<K;ee++)I(Y[ee],V,C,L,O)}function z(P){P.target.removeEventListener("dispose",z);for(const C in d){const L=d[C],O=P.target.uuid;O in L&&(L[O].dispose(),delete L[O])}}}function fE(i,e){function t(){let W=!1;const Te=new Bt;let Se=null;const Pe=new Bt(0,0,0,0);return{setMask:function($){Se!==$&&!W&&(i.colorMask($,$,$,$),Se=$)},setLocked:function($){W=$},setClear:function($,k,Ie,Ye,vt){vt===!0&&($*=Ye,k*=Ye,Ie*=Ye),Te.set($,k,Ie,Ye),Pe.equals(Te)===!1&&(i.clearColor($,k,Ie,Ye),Pe.copy(Te))},reset:function(){W=!1,Se=null,Pe.set(-1,0,0,0)}}}function n(){let W=!1,Te=!1,Se=null,Pe=null,$=null;return{setReversed:function(k){if(Te!==k){const Ie=e.get("EXT_clip_control");k?Ie.clipControlEXT(Ie.LOWER_LEFT_EXT,Ie.ZERO_TO_ONE_EXT):Ie.clipControlEXT(Ie.LOWER_LEFT_EXT,Ie.NEGATIVE_ONE_TO_ONE_EXT),Te=k;const Ye=$;$=null,this.setClear(Ye)}},getReversed:function(){return Te},setTest:function(k){k?ye(i.DEPTH_TEST):se(i.DEPTH_TEST)},setMask:function(k){Se!==k&&!W&&(i.depthMask(k),Se=k)},setFunc:function(k){if(Te&&(k=Bg[k]),Pe!==k){switch(k){case Co:i.depthFunc(i.NEVER);break;case Ro:i.depthFunc(i.ALWAYS);break;case Po:i.depthFunc(i.LESS);break;case xr:i.depthFunc(i.LEQUAL);break;case Do:i.depthFunc(i.EQUAL);break;case Lo:i.depthFunc(i.GEQUAL);break;case Fo:i.depthFunc(i.GREATER);break;case Io:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Pe=k}},setLocked:function(k){W=k},setClear:function(k){$!==k&&($=k,Te&&(k=1-k),i.clearDepth(k))},reset:function(){W=!1,Se=null,Pe=null,$=null,Te=!1}}}function s(){let W=!1,Te=null,Se=null,Pe=null,$=null,k=null,Ie=null,Ye=null,vt=null;return{setTest:function(ot){W||(ot?ye(i.STENCIL_TEST):se(i.STENCIL_TEST))},setMask:function(ot){Te!==ot&&!W&&(i.stencilMask(ot),Te=ot)},setFunc:function(ot,An,Gt){(Se!==ot||Pe!==An||$!==Gt)&&(i.stencilFunc(ot,An,Gt),Se=ot,Pe=An,$=Gt)},setOp:function(ot,An,Gt){(k!==ot||Ie!==An||Ye!==Gt)&&(i.stencilOp(ot,An,Gt),k=ot,Ie=An,Ye=Gt)},setLocked:function(ot){W=ot},setClear:function(ot){vt!==ot&&(i.clearStencil(ot),vt=ot)},reset:function(){W=!1,Te=null,Se=null,Pe=null,$=null,k=null,Ie=null,Ye=null,vt=null}}}const o=new t,c=new n,h=new s,f=new WeakMap,d=new WeakMap;let p={},g={},_=new WeakMap,x=[],E=null,T=!1,S=null,y=null,D=null,F=null,I=null,z=null,P=null,V=new lt(0,0,0),C=0,L=!1,O=null,B=null,Y=null,ee=null,K=null;const ne=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let Z=!1,ie=0;const pe=i.getParameter(i.VERSION);pe.indexOf("WebGL")!==-1?(ie=parseFloat(/^WebGL (\d)/.exec(pe)[1]),Z=ie>=1):pe.indexOf("OpenGL ES")!==-1&&(ie=parseFloat(/^OpenGL ES (\d)/.exec(pe)[1]),Z=ie>=2);let ve=null,De={};const Ne=i.getParameter(i.SCISSOR_BOX),Le=i.getParameter(i.VIEWPORT),Ke=new Bt().fromArray(Ne),et=new Bt().fromArray(Le);function ct(W,Te,Se,Pe){const $=new Uint8Array(4),k=i.createTexture();i.bindTexture(W,k),i.texParameteri(W,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(W,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ie=0;Ie<Se;Ie++)W===i.TEXTURE_3D||W===i.TEXTURE_2D_ARRAY?i.texImage3D(Te,0,i.RGBA,1,1,Pe,0,i.RGBA,i.UNSIGNED_BYTE,$):i.texImage2D(Te+Ie,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,$);return k}const ce={};ce[i.TEXTURE_2D]=ct(i.TEXTURE_2D,i.TEXTURE_2D,1),ce[i.TEXTURE_CUBE_MAP]=ct(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),ce[i.TEXTURE_2D_ARRAY]=ct(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),ce[i.TEXTURE_3D]=ct(i.TEXTURE_3D,i.TEXTURE_3D,1,1),o.setClear(0,0,0,1),c.setClear(1),h.setClear(0),ye(i.DEPTH_TEST),c.setFunc(xr),tt(!1),kt(Nc),ye(i.CULL_FACE),mt(ci);function ye(W){p[W]!==!0&&(i.enable(W),p[W]=!0)}function se(W){p[W]!==!1&&(i.disable(W),p[W]=!1)}function Me(W,Te){return g[W]!==Te?(i.bindFramebuffer(W,Te),g[W]=Te,W===i.DRAW_FRAMEBUFFER&&(g[i.FRAMEBUFFER]=Te),W===i.FRAMEBUFFER&&(g[i.DRAW_FRAMEBUFFER]=Te),!0):!1}function We(W,Te){let Se=x,Pe=!1;if(W){Se=_.get(Te),Se===void 0&&(Se=[],_.set(Te,Se));const $=W.textures;if(Se.length!==$.length||Se[0]!==i.COLOR_ATTACHMENT0){for(let k=0,Ie=$.length;k<Ie;k++)Se[k]=i.COLOR_ATTACHMENT0+k;Se.length=$.length,Pe=!0}}else Se[0]!==i.BACK&&(Se[0]=i.BACK,Pe=!0);Pe&&i.drawBuffers(Se)}function je(W){return E!==W?(i.useProgram(W),E=W,!0):!1}const Tt={[Gi]:i.FUNC_ADD,[lg]:i.FUNC_SUBTRACT,[cg]:i.FUNC_REVERSE_SUBTRACT};Tt[ug]=i.MIN,Tt[hg]=i.MAX;const dt={[dg]:i.ZERO,[fg]:i.ONE,[pg]:i.SRC_COLOR,[To]:i.SRC_ALPHA,[yg]:i.SRC_ALPHA_SATURATE,[vg]:i.DST_COLOR,[_g]:i.DST_ALPHA,[mg]:i.ONE_MINUS_SRC_COLOR,[Ao]:i.ONE_MINUS_SRC_ALPHA,[xg]:i.ONE_MINUS_DST_COLOR,[gg]:i.ONE_MINUS_DST_ALPHA,[Sg]:i.CONSTANT_COLOR,[Eg]:i.ONE_MINUS_CONSTANT_COLOR,[Mg]:i.CONSTANT_ALPHA,[bg]:i.ONE_MINUS_CONSTANT_ALPHA};function mt(W,Te,Se,Pe,$,k,Ie,Ye,vt,ot){if(W===ci){T===!0&&(se(i.BLEND),T=!1);return}if(T===!1&&(ye(i.BLEND),T=!0),W!==og){if(W!==S||ot!==L){if((y!==Gi||I!==Gi)&&(i.blendEquation(i.FUNC_ADD),y=Gi,I=Gi),ot)switch(W){case gr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Oc:i.blendFunc(i.ONE,i.ONE);break;case kc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Bc:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:yt("WebGLState: Invalid blending: ",W);break}else switch(W){case gr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Oc:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case kc:yt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Bc:yt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:yt("WebGLState: Invalid blending: ",W);break}D=null,F=null,z=null,P=null,V.set(0,0,0),C=0,S=W,L=ot}return}$=$||Te,k=k||Se,Ie=Ie||Pe,(Te!==y||$!==I)&&(i.blendEquationSeparate(Tt[Te],Tt[$]),y=Te,I=$),(Se!==D||Pe!==F||k!==z||Ie!==P)&&(i.blendFuncSeparate(dt[Se],dt[Pe],dt[k],dt[Ie]),D=Se,F=Pe,z=k,P=Ie),(Ye.equals(V)===!1||vt!==C)&&(i.blendColor(Ye.r,Ye.g,Ye.b,vt),V.copy(Ye),C=vt),S=W,L=!1}function Mt(W,Te){W.side===ai?se(i.CULL_FACE):ye(i.CULL_FACE);let Se=W.side===mn;Te&&(Se=!Se),tt(Se),W.blending===gr&&W.transparent===!1?mt(ci):mt(W.blending,W.blendEquation,W.blendSrc,W.blendDst,W.blendEquationAlpha,W.blendSrcAlpha,W.blendDstAlpha,W.blendColor,W.blendAlpha,W.premultipliedAlpha),c.setFunc(W.depthFunc),c.setTest(W.depthTest),c.setMask(W.depthWrite),o.setMask(W.colorWrite);const Pe=W.stencilWrite;h.setTest(Pe),Pe&&(h.setMask(W.stencilWriteMask),h.setFunc(W.stencilFunc,W.stencilRef,W.stencilFuncMask),h.setOp(W.stencilFail,W.stencilZFail,W.stencilZPass)),Pt(W.polygonOffset,W.polygonOffsetFactor,W.polygonOffsetUnits),W.alphaToCoverage===!0?ye(i.SAMPLE_ALPHA_TO_COVERAGE):se(i.SAMPLE_ALPHA_TO_COVERAGE)}function tt(W){O!==W&&(W?i.frontFace(i.CW):i.frontFace(i.CCW),O=W)}function kt(W){W!==sg?(ye(i.CULL_FACE),W!==B&&(W===Nc?i.cullFace(i.BACK):W===ag?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):se(i.CULL_FACE),B=W}function H(W){W!==Y&&(Z&&i.lineWidth(W),Y=W)}function Pt(W,Te,Se){W?(ye(i.POLYGON_OFFSET_FILL),(ee!==Te||K!==Se)&&(ee=Te,K=Se,c.getReversed()&&(Te=-Te),i.polygonOffset(Te,Se))):se(i.POLYGON_OFFSET_FILL)}function ft(W){W?ye(i.SCISSOR_TEST):se(i.SCISSOR_TEST)}function gt(W){W===void 0&&(W=i.TEXTURE0+ne-1),ve!==W&&(i.activeTexture(W),ve=W)}function Ue(W,Te,Se){Se===void 0&&(ve===null?Se=i.TEXTURE0+ne-1:Se=ve);let Pe=De[Se];Pe===void 0&&(Pe={type:void 0,texture:void 0},De[Se]=Pe),(Pe.type!==W||Pe.texture!==Te)&&(ve!==Se&&(i.activeTexture(Se),ve=Se),i.bindTexture(W,Te||ce[W]),Pe.type=W,Pe.texture=Te)}function U(){const W=De[ve];W!==void 0&&W.type!==void 0&&(i.bindTexture(W.type,null),W.type=void 0,W.texture=void 0)}function b(){try{i.compressedTexImage2D(...arguments)}catch(W){yt("WebGLState:",W)}}function G(){try{i.compressedTexImage3D(...arguments)}catch(W){yt("WebGLState:",W)}}function ae(){try{i.texSubImage2D(...arguments)}catch(W){yt("WebGLState:",W)}}function de(){try{i.texSubImage3D(...arguments)}catch(W){yt("WebGLState:",W)}}function le(){try{i.compressedTexSubImage2D(...arguments)}catch(W){yt("WebGLState:",W)}}function Oe(){try{i.compressedTexSubImage3D(...arguments)}catch(W){yt("WebGLState:",W)}}function we(){try{i.texStorage2D(...arguments)}catch(W){yt("WebGLState:",W)}}function Ge(){try{i.texStorage3D(...arguments)}catch(W){yt("WebGLState:",W)}}function Xe(){try{i.texImage2D(...arguments)}catch(W){yt("WebGLState:",W)}}function xe(){try{i.texImage3D(...arguments)}catch(W){yt("WebGLState:",W)}}function Ee(W){Ke.equals(W)===!1&&(i.scissor(W.x,W.y,W.z,W.w),Ke.copy(W))}function ke(W){et.equals(W)===!1&&(i.viewport(W.x,W.y,W.z,W.w),et.copy(W))}function Be(W,Te){let Se=d.get(Te);Se===void 0&&(Se=new WeakMap,d.set(Te,Se));let Pe=Se.get(W);Pe===void 0&&(Pe=i.getUniformBlockIndex(Te,W.name),Se.set(W,Pe))}function Fe(W,Te){const Pe=d.get(Te).get(W);f.get(Te)!==Pe&&(i.uniformBlockBinding(Te,Pe,W.__bindingPointIndex),f.set(Te,Pe))}function nt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),c.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),p={},ve=null,De={},g={},_=new WeakMap,x=[],E=null,T=!1,S=null,y=null,D=null,F=null,I=null,z=null,P=null,V=new lt(0,0,0),C=0,L=!1,O=null,B=null,Y=null,ee=null,K=null,Ke.set(0,0,i.canvas.width,i.canvas.height),et.set(0,0,i.canvas.width,i.canvas.height),o.reset(),c.reset(),h.reset()}return{buffers:{color:o,depth:c,stencil:h},enable:ye,disable:se,bindFramebuffer:Me,drawBuffers:We,useProgram:je,setBlending:mt,setMaterial:Mt,setFlipSided:tt,setCullFace:kt,setLineWidth:H,setPolygonOffset:Pt,setScissorTest:ft,activeTexture:gt,bindTexture:Ue,unbindTexture:U,compressedTexImage2D:b,compressedTexImage3D:G,texImage2D:Xe,texImage3D:xe,updateUBOMapping:Be,uniformBlockBinding:Fe,texStorage2D:we,texStorage3D:Ge,texSubImage2D:ae,texSubImage3D:de,compressedTexSubImage2D:le,compressedTexSubImage3D:Oe,scissor:Ee,viewport:ke,reset:nt}}function pE(i,e,t,n,s,o,c){const h=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,f=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),d=new Qe,p=new WeakMap;let g;const _=new WeakMap;let x=!1;try{x=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function E(U,b){return x?new OffscreenCanvas(U,b):sa("canvas")}function T(U,b,G){let ae=1;const de=Ue(U);if((de.width>G||de.height>G)&&(ae=G/Math.max(de.width,de.height)),ae<1)if(typeof HTMLImageElement<"u"&&U instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&U instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&U instanceof ImageBitmap||typeof VideoFrame<"u"&&U instanceof VideoFrame){const le=Math.floor(ae*de.width),Oe=Math.floor(ae*de.height);g===void 0&&(g=E(le,Oe));const we=b?E(le,Oe):g;return we.width=le,we.height=Oe,we.getContext("2d").drawImage(U,0,0,le,Oe),qe("WebGLRenderer: Texture has been resized from ("+de.width+"x"+de.height+") to ("+le+"x"+Oe+")."),we}else return"data"in U&&qe("WebGLRenderer: Image in DataTexture is too big ("+de.width+"x"+de.height+")."),U;return U}function S(U){return U.generateMipmaps}function y(U){i.generateMipmap(U)}function D(U){return U.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:U.isWebGL3DRenderTarget?i.TEXTURE_3D:U.isWebGLArrayRenderTarget||U.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function F(U,b,G,ae,de=!1){if(U!==null){if(i[U]!==void 0)return i[U];qe("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+U+"'")}let le=b;if(b===i.RED&&(G===i.FLOAT&&(le=i.R32F),G===i.HALF_FLOAT&&(le=i.R16F),G===i.UNSIGNED_BYTE&&(le=i.R8)),b===i.RED_INTEGER&&(G===i.UNSIGNED_BYTE&&(le=i.R8UI),G===i.UNSIGNED_SHORT&&(le=i.R16UI),G===i.UNSIGNED_INT&&(le=i.R32UI),G===i.BYTE&&(le=i.R8I),G===i.SHORT&&(le=i.R16I),G===i.INT&&(le=i.R32I)),b===i.RG&&(G===i.FLOAT&&(le=i.RG32F),G===i.HALF_FLOAT&&(le=i.RG16F),G===i.UNSIGNED_BYTE&&(le=i.RG8)),b===i.RG_INTEGER&&(G===i.UNSIGNED_BYTE&&(le=i.RG8UI),G===i.UNSIGNED_SHORT&&(le=i.RG16UI),G===i.UNSIGNED_INT&&(le=i.RG32UI),G===i.BYTE&&(le=i.RG8I),G===i.SHORT&&(le=i.RG16I),G===i.INT&&(le=i.RG32I)),b===i.RGB_INTEGER&&(G===i.UNSIGNED_BYTE&&(le=i.RGB8UI),G===i.UNSIGNED_SHORT&&(le=i.RGB16UI),G===i.UNSIGNED_INT&&(le=i.RGB32UI),G===i.BYTE&&(le=i.RGB8I),G===i.SHORT&&(le=i.RGB16I),G===i.INT&&(le=i.RGB32I)),b===i.RGBA_INTEGER&&(G===i.UNSIGNED_BYTE&&(le=i.RGBA8UI),G===i.UNSIGNED_SHORT&&(le=i.RGBA16UI),G===i.UNSIGNED_INT&&(le=i.RGBA32UI),G===i.BYTE&&(le=i.RGBA8I),G===i.SHORT&&(le=i.RGBA16I),G===i.INT&&(le=i.RGBA32I)),b===i.RGB&&(G===i.UNSIGNED_INT_5_9_9_9_REV&&(le=i.RGB9_E5),G===i.UNSIGNED_INT_10F_11F_11F_REV&&(le=i.R11F_G11F_B10F)),b===i.RGBA){const Oe=de?ra:St.getTransfer(ae);G===i.FLOAT&&(le=i.RGBA32F),G===i.HALF_FLOAT&&(le=i.RGBA16F),G===i.UNSIGNED_BYTE&&(le=Oe===Ct?i.SRGB8_ALPHA8:i.RGBA8),G===i.UNSIGNED_SHORT_4_4_4_4&&(le=i.RGBA4),G===i.UNSIGNED_SHORT_5_5_5_1&&(le=i.RGB5_A1)}return(le===i.R16F||le===i.R32F||le===i.RG16F||le===i.RG32F||le===i.RGBA16F||le===i.RGBA32F)&&e.get("EXT_color_buffer_float"),le}function I(U,b){let G;return U?b===null||b===qn||b===jr?G=i.DEPTH24_STENCIL8:b===Wn?G=i.DEPTH32F_STENCIL8:b===Xr&&(G=i.DEPTH24_STENCIL8,qe("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===qn||b===jr?G=i.DEPTH_COMPONENT24:b===Wn?G=i.DEPTH_COMPONENT32F:b===Xr&&(G=i.DEPTH_COMPONENT16),G}function z(U,b){return S(U)===!0||U.isFramebufferTexture&&U.minFilter!==en&&U.minFilter!==sn?Math.log2(Math.max(b.width,b.height))+1:U.mipmaps!==void 0&&U.mipmaps.length>0?U.mipmaps.length:U.isCompressedTexture&&Array.isArray(U.image)?b.mipmaps.length:1}function P(U){const b=U.target;b.removeEventListener("dispose",P),C(b),b.isVideoTexture&&p.delete(b)}function V(U){const b=U.target;b.removeEventListener("dispose",V),O(b)}function C(U){const b=n.get(U);if(b.__webglInit===void 0)return;const G=U.source,ae=_.get(G);if(ae){const de=ae[b.__cacheKey];de.usedTimes--,de.usedTimes===0&&L(U),Object.keys(ae).length===0&&_.delete(G)}n.remove(U)}function L(U){const b=n.get(U);i.deleteTexture(b.__webglTexture);const G=U.source,ae=_.get(G);delete ae[b.__cacheKey],c.memory.textures--}function O(U){const b=n.get(U);if(U.depthTexture&&(U.depthTexture.dispose(),n.remove(U.depthTexture)),U.isWebGLCubeRenderTarget)for(let ae=0;ae<6;ae++){if(Array.isArray(b.__webglFramebuffer[ae]))for(let de=0;de<b.__webglFramebuffer[ae].length;de++)i.deleteFramebuffer(b.__webglFramebuffer[ae][de]);else i.deleteFramebuffer(b.__webglFramebuffer[ae]);b.__webglDepthbuffer&&i.deleteRenderbuffer(b.__webglDepthbuffer[ae])}else{if(Array.isArray(b.__webglFramebuffer))for(let ae=0;ae<b.__webglFramebuffer.length;ae++)i.deleteFramebuffer(b.__webglFramebuffer[ae]);else i.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&i.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&i.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let ae=0;ae<b.__webglColorRenderbuffer.length;ae++)b.__webglColorRenderbuffer[ae]&&i.deleteRenderbuffer(b.__webglColorRenderbuffer[ae]);b.__webglDepthRenderbuffer&&i.deleteRenderbuffer(b.__webglDepthRenderbuffer)}const G=U.textures;for(let ae=0,de=G.length;ae<de;ae++){const le=n.get(G[ae]);le.__webglTexture&&(i.deleteTexture(le.__webglTexture),c.memory.textures--),n.remove(G[ae])}n.remove(U)}let B=0;function Y(){B=0}function ee(){const U=B;return U>=s.maxTextures&&qe("WebGLTextures: Trying to use "+U+" texture units while this GPU supports only "+s.maxTextures),B+=1,U}function K(U){const b=[];return b.push(U.wrapS),b.push(U.wrapT),b.push(U.wrapR||0),b.push(U.magFilter),b.push(U.minFilter),b.push(U.anisotropy),b.push(U.internalFormat),b.push(U.format),b.push(U.type),b.push(U.generateMipmaps),b.push(U.premultiplyAlpha),b.push(U.flipY),b.push(U.unpackAlignment),b.push(U.colorSpace),b.join()}function ne(U,b){const G=n.get(U);if(U.isVideoTexture&&ft(U),U.isRenderTargetTexture===!1&&U.isExternalTexture!==!0&&U.version>0&&G.__version!==U.version){const ae=U.image;if(ae===null)qe("WebGLRenderer: Texture marked for update but no image data found.");else if(ae.complete===!1)qe("WebGLRenderer: Texture marked for update but image is incomplete");else{ce(G,U,b);return}}else U.isExternalTexture&&(G.__webglTexture=U.sourceTexture?U.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,G.__webglTexture,i.TEXTURE0+b)}function Z(U,b){const G=n.get(U);if(U.isRenderTargetTexture===!1&&U.version>0&&G.__version!==U.version){ce(G,U,b);return}else U.isExternalTexture&&(G.__webglTexture=U.sourceTexture?U.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,G.__webglTexture,i.TEXTURE0+b)}function ie(U,b){const G=n.get(U);if(U.isRenderTargetTexture===!1&&U.version>0&&G.__version!==U.version){ce(G,U,b);return}t.bindTexture(i.TEXTURE_3D,G.__webglTexture,i.TEXTURE0+b)}function pe(U,b){const G=n.get(U);if(U.isCubeDepthTexture!==!0&&U.version>0&&G.__version!==U.version){ye(G,U,b);return}t.bindTexture(i.TEXTURE_CUBE_MAP,G.__webglTexture,i.TEXTURE0+b)}const ve={[Uo]:i.REPEAT,[li]:i.CLAMP_TO_EDGE,[No]:i.MIRRORED_REPEAT},De={[en]:i.NEAREST,[Ag]:i.NEAREST_MIPMAP_NEAREST,[Es]:i.NEAREST_MIPMAP_LINEAR,[sn]:i.LINEAR,[Ba]:i.LINEAR_MIPMAP_NEAREST,[$i]:i.LINEAR_MIPMAP_LINEAR},Ne={[Pg]:i.NEVER,[Ug]:i.ALWAYS,[Dg]:i.LESS,[Pl]:i.LEQUAL,[Lg]:i.EQUAL,[Dl]:i.GEQUAL,[Fg]:i.GREATER,[Ig]:i.NOTEQUAL};function Le(U,b){if(b.type===Wn&&e.has("OES_texture_float_linear")===!1&&(b.magFilter===sn||b.magFilter===Ba||b.magFilter===Es||b.magFilter===$i||b.minFilter===sn||b.minFilter===Ba||b.minFilter===Es||b.minFilter===$i)&&qe("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(U,i.TEXTURE_WRAP_S,ve[b.wrapS]),i.texParameteri(U,i.TEXTURE_WRAP_T,ve[b.wrapT]),(U===i.TEXTURE_3D||U===i.TEXTURE_2D_ARRAY)&&i.texParameteri(U,i.TEXTURE_WRAP_R,ve[b.wrapR]),i.texParameteri(U,i.TEXTURE_MAG_FILTER,De[b.magFilter]),i.texParameteri(U,i.TEXTURE_MIN_FILTER,De[b.minFilter]),b.compareFunction&&(i.texParameteri(U,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(U,i.TEXTURE_COMPARE_FUNC,Ne[b.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===en||b.minFilter!==Es&&b.minFilter!==$i||b.type===Wn&&e.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||n.get(b).__currentAnisotropy){const G=e.get("EXT_texture_filter_anisotropic");i.texParameterf(U,G.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,s.getMaxAnisotropy())),n.get(b).__currentAnisotropy=b.anisotropy}}}function Ke(U,b){let G=!1;U.__webglInit===void 0&&(U.__webglInit=!0,b.addEventListener("dispose",P));const ae=b.source;let de=_.get(ae);de===void 0&&(de={},_.set(ae,de));const le=K(b);if(le!==U.__cacheKey){de[le]===void 0&&(de[le]={texture:i.createTexture(),usedTimes:0},c.memory.textures++,G=!0),de[le].usedTimes++;const Oe=de[U.__cacheKey];Oe!==void 0&&(de[U.__cacheKey].usedTimes--,Oe.usedTimes===0&&L(b)),U.__cacheKey=le,U.__webglTexture=de[le].texture}return G}function et(U,b,G){return Math.floor(Math.floor(U/G)/b)}function ct(U,b,G,ae){const le=U.updateRanges;if(le.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,b.width,b.height,G,ae,b.data);else{le.sort((xe,Ee)=>xe.start-Ee.start);let Oe=0;for(let xe=1;xe<le.length;xe++){const Ee=le[Oe],ke=le[xe],Be=Ee.start+Ee.count,Fe=et(ke.start,b.width,4),nt=et(Ee.start,b.width,4);ke.start<=Be+1&&Fe===nt&&et(ke.start+ke.count-1,b.width,4)===Fe?Ee.count=Math.max(Ee.count,ke.start+ke.count-Ee.start):(++Oe,le[Oe]=ke)}le.length=Oe+1;const we=i.getParameter(i.UNPACK_ROW_LENGTH),Ge=i.getParameter(i.UNPACK_SKIP_PIXELS),Xe=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,b.width);for(let xe=0,Ee=le.length;xe<Ee;xe++){const ke=le[xe],Be=Math.floor(ke.start/4),Fe=Math.ceil(ke.count/4),nt=Be%b.width,W=Math.floor(Be/b.width),Te=Fe,Se=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,nt),i.pixelStorei(i.UNPACK_SKIP_ROWS,W),t.texSubImage2D(i.TEXTURE_2D,0,nt,W,Te,Se,G,ae,b.data)}U.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,we),i.pixelStorei(i.UNPACK_SKIP_PIXELS,Ge),i.pixelStorei(i.UNPACK_SKIP_ROWS,Xe)}}function ce(U,b,G){let ae=i.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(ae=i.TEXTURE_2D_ARRAY),b.isData3DTexture&&(ae=i.TEXTURE_3D);const de=Ke(U,b),le=b.source;t.bindTexture(ae,U.__webglTexture,i.TEXTURE0+G);const Oe=n.get(le);if(le.version!==Oe.__version||de===!0){t.activeTexture(i.TEXTURE0+G);const we=St.getPrimaries(St.workingColorSpace),Ge=b.colorSpace===Ei?null:St.getPrimaries(b.colorSpace),Xe=b.colorSpace===Ei||we===Ge?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Xe);let xe=T(b.image,!1,s.maxTextureSize);xe=gt(b,xe);const Ee=o.convert(b.format,b.colorSpace),ke=o.convert(b.type);let Be=F(b.internalFormat,Ee,ke,b.colorSpace,b.isVideoTexture);Le(ae,b);let Fe;const nt=b.mipmaps,W=b.isVideoTexture!==!0,Te=Oe.__version===void 0||de===!0,Se=le.dataReady,Pe=z(b,xe);if(b.isDepthTexture)Be=I(b.format===Xi,b.type),Te&&(W?t.texStorage2D(i.TEXTURE_2D,1,Be,xe.width,xe.height):t.texImage2D(i.TEXTURE_2D,0,Be,xe.width,xe.height,0,Ee,ke,null));else if(b.isDataTexture)if(nt.length>0){W&&Te&&t.texStorage2D(i.TEXTURE_2D,Pe,Be,nt[0].width,nt[0].height);for(let $=0,k=nt.length;$<k;$++)Fe=nt[$],W?Se&&t.texSubImage2D(i.TEXTURE_2D,$,0,0,Fe.width,Fe.height,Ee,ke,Fe.data):t.texImage2D(i.TEXTURE_2D,$,Be,Fe.width,Fe.height,0,Ee,ke,Fe.data);b.generateMipmaps=!1}else W?(Te&&t.texStorage2D(i.TEXTURE_2D,Pe,Be,xe.width,xe.height),Se&&ct(b,xe,Ee,ke)):t.texImage2D(i.TEXTURE_2D,0,Be,xe.width,xe.height,0,Ee,ke,xe.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){W&&Te&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Pe,Be,nt[0].width,nt[0].height,xe.depth);for(let $=0,k=nt.length;$<k;$++)if(Fe=nt[$],b.format!==Fn)if(Ee!==null)if(W){if(Se)if(b.layerUpdates.size>0){const Ie=Su(Fe.width,Fe.height,b.format,b.type);for(const Ye of b.layerUpdates){const vt=Fe.data.subarray(Ye*Ie/Fe.data.BYTES_PER_ELEMENT,(Ye+1)*Ie/Fe.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,$,0,0,Ye,Fe.width,Fe.height,1,Ee,vt)}b.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,$,0,0,0,Fe.width,Fe.height,xe.depth,Ee,Fe.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,$,Be,Fe.width,Fe.height,xe.depth,0,Fe.data,0,0);else qe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else W?Se&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,$,0,0,0,Fe.width,Fe.height,xe.depth,Ee,ke,Fe.data):t.texImage3D(i.TEXTURE_2D_ARRAY,$,Be,Fe.width,Fe.height,xe.depth,0,Ee,ke,Fe.data)}else{W&&Te&&t.texStorage2D(i.TEXTURE_2D,Pe,Be,nt[0].width,nt[0].height);for(let $=0,k=nt.length;$<k;$++)Fe=nt[$],b.format!==Fn?Ee!==null?W?Se&&t.compressedTexSubImage2D(i.TEXTURE_2D,$,0,0,Fe.width,Fe.height,Ee,Fe.data):t.compressedTexImage2D(i.TEXTURE_2D,$,Be,Fe.width,Fe.height,0,Fe.data):qe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):W?Se&&t.texSubImage2D(i.TEXTURE_2D,$,0,0,Fe.width,Fe.height,Ee,ke,Fe.data):t.texImage2D(i.TEXTURE_2D,$,Be,Fe.width,Fe.height,0,Ee,ke,Fe.data)}else if(b.isDataArrayTexture)if(W){if(Te&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Pe,Be,xe.width,xe.height,xe.depth),Se)if(b.layerUpdates.size>0){const $=Su(xe.width,xe.height,b.format,b.type);for(const k of b.layerUpdates){const Ie=xe.data.subarray(k*$/xe.data.BYTES_PER_ELEMENT,(k+1)*$/xe.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,k,xe.width,xe.height,1,Ee,ke,Ie)}b.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,xe.width,xe.height,xe.depth,Ee,ke,xe.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Be,xe.width,xe.height,xe.depth,0,Ee,ke,xe.data);else if(b.isData3DTexture)W?(Te&&t.texStorage3D(i.TEXTURE_3D,Pe,Be,xe.width,xe.height,xe.depth),Se&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,xe.width,xe.height,xe.depth,Ee,ke,xe.data)):t.texImage3D(i.TEXTURE_3D,0,Be,xe.width,xe.height,xe.depth,0,Ee,ke,xe.data);else if(b.isFramebufferTexture){if(Te)if(W)t.texStorage2D(i.TEXTURE_2D,Pe,Be,xe.width,xe.height);else{let $=xe.width,k=xe.height;for(let Ie=0;Ie<Pe;Ie++)t.texImage2D(i.TEXTURE_2D,Ie,Be,$,k,0,Ee,ke,null),$>>=1,k>>=1}}else if(nt.length>0){if(W&&Te){const $=Ue(nt[0]);t.texStorage2D(i.TEXTURE_2D,Pe,Be,$.width,$.height)}for(let $=0,k=nt.length;$<k;$++)Fe=nt[$],W?Se&&t.texSubImage2D(i.TEXTURE_2D,$,0,0,Ee,ke,Fe):t.texImage2D(i.TEXTURE_2D,$,Be,Ee,ke,Fe);b.generateMipmaps=!1}else if(W){if(Te){const $=Ue(xe);t.texStorage2D(i.TEXTURE_2D,Pe,Be,$.width,$.height)}Se&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Ee,ke,xe)}else t.texImage2D(i.TEXTURE_2D,0,Be,Ee,ke,xe);S(b)&&y(ae),Oe.__version=le.version,b.onUpdate&&b.onUpdate(b)}U.__version=b.version}function ye(U,b,G){if(b.image.length!==6)return;const ae=Ke(U,b),de=b.source;t.bindTexture(i.TEXTURE_CUBE_MAP,U.__webglTexture,i.TEXTURE0+G);const le=n.get(de);if(de.version!==le.__version||ae===!0){t.activeTexture(i.TEXTURE0+G);const Oe=St.getPrimaries(St.workingColorSpace),we=b.colorSpace===Ei?null:St.getPrimaries(b.colorSpace),Ge=b.colorSpace===Ei||Oe===we?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ge);const Xe=b.isCompressedTexture||b.image[0].isCompressedTexture,xe=b.image[0]&&b.image[0].isDataTexture,Ee=[];for(let k=0;k<6;k++)!Xe&&!xe?Ee[k]=T(b.image[k],!0,s.maxCubemapSize):Ee[k]=xe?b.image[k].image:b.image[k],Ee[k]=gt(b,Ee[k]);const ke=Ee[0],Be=o.convert(b.format,b.colorSpace),Fe=o.convert(b.type),nt=F(b.internalFormat,Be,Fe,b.colorSpace),W=b.isVideoTexture!==!0,Te=le.__version===void 0||ae===!0,Se=de.dataReady;let Pe=z(b,ke);Le(i.TEXTURE_CUBE_MAP,b);let $;if(Xe){W&&Te&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Pe,nt,ke.width,ke.height);for(let k=0;k<6;k++){$=Ee[k].mipmaps;for(let Ie=0;Ie<$.length;Ie++){const Ye=$[Ie];b.format!==Fn?Be!==null?W?Se&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+k,Ie,0,0,Ye.width,Ye.height,Be,Ye.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+k,Ie,nt,Ye.width,Ye.height,0,Ye.data):qe("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):W?Se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+k,Ie,0,0,Ye.width,Ye.height,Be,Fe,Ye.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+k,Ie,nt,Ye.width,Ye.height,0,Be,Fe,Ye.data)}}}else{if($=b.mipmaps,W&&Te){$.length>0&&Pe++;const k=Ue(Ee[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Pe,nt,k.width,k.height)}for(let k=0;k<6;k++)if(xe){W?Se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+k,0,0,0,Ee[k].width,Ee[k].height,Be,Fe,Ee[k].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+k,0,nt,Ee[k].width,Ee[k].height,0,Be,Fe,Ee[k].data);for(let Ie=0;Ie<$.length;Ie++){const vt=$[Ie].image[k].image;W?Se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+k,Ie+1,0,0,vt.width,vt.height,Be,Fe,vt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+k,Ie+1,nt,vt.width,vt.height,0,Be,Fe,vt.data)}}else{W?Se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+k,0,0,0,Be,Fe,Ee[k]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+k,0,nt,Be,Fe,Ee[k]);for(let Ie=0;Ie<$.length;Ie++){const Ye=$[Ie];W?Se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+k,Ie+1,0,0,Be,Fe,Ye.image[k]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+k,Ie+1,nt,Be,Fe,Ye.image[k])}}}S(b)&&y(i.TEXTURE_CUBE_MAP),le.__version=de.version,b.onUpdate&&b.onUpdate(b)}U.__version=b.version}function se(U,b,G,ae,de,le){const Oe=o.convert(G.format,G.colorSpace),we=o.convert(G.type),Ge=F(G.internalFormat,Oe,we,G.colorSpace),Xe=n.get(b),xe=n.get(G);if(xe.__renderTarget=b,!Xe.__hasExternalTextures){const Ee=Math.max(1,b.width>>le),ke=Math.max(1,b.height>>le);de===i.TEXTURE_3D||de===i.TEXTURE_2D_ARRAY?t.texImage3D(de,le,Ge,Ee,ke,b.depth,0,Oe,we,null):t.texImage2D(de,le,Ge,Ee,ke,0,Oe,we,null)}t.bindFramebuffer(i.FRAMEBUFFER,U),Pt(b)?h.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ae,de,xe.__webglTexture,0,H(b)):(de===i.TEXTURE_2D||de>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&de<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ae,de,xe.__webglTexture,le),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Me(U,b,G){if(i.bindRenderbuffer(i.RENDERBUFFER,U),b.depthBuffer){const ae=b.depthTexture,de=ae&&ae.isDepthTexture?ae.type:null,le=I(b.stencilBuffer,de),Oe=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;Pt(b)?h.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,H(b),le,b.width,b.height):G?i.renderbufferStorageMultisample(i.RENDERBUFFER,H(b),le,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,le,b.width,b.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Oe,i.RENDERBUFFER,U)}else{const ae=b.textures;for(let de=0;de<ae.length;de++){const le=ae[de],Oe=o.convert(le.format,le.colorSpace),we=o.convert(le.type),Ge=F(le.internalFormat,Oe,we,le.colorSpace);Pt(b)?h.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,H(b),Ge,b.width,b.height):G?i.renderbufferStorageMultisample(i.RENDERBUFFER,H(b),Ge,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,Ge,b.width,b.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function We(U,b,G){const ae=b.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,U),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const de=n.get(b.depthTexture);if(de.__renderTarget=b,(!de.__webglTexture||b.depthTexture.image.width!==b.width||b.depthTexture.image.height!==b.height)&&(b.depthTexture.image.width=b.width,b.depthTexture.image.height=b.height,b.depthTexture.needsUpdate=!0),ae){if(de.__webglInit===void 0&&(de.__webglInit=!0,b.depthTexture.addEventListener("dispose",P)),de.__webglTexture===void 0){de.__webglTexture=i.createTexture(),t.bindTexture(i.TEXTURE_CUBE_MAP,de.__webglTexture),Le(i.TEXTURE_CUBE_MAP,b.depthTexture);const Xe=o.convert(b.depthTexture.format),xe=o.convert(b.depthTexture.type);let Ee;b.depthTexture.format===di?Ee=i.DEPTH_COMPONENT24:b.depthTexture.format===Xi&&(Ee=i.DEPTH24_STENCIL8);for(let ke=0;ke<6;ke++)i.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ke,0,Ee,b.width,b.height,0,Xe,xe,null)}}else ne(b.depthTexture,0);const le=de.__webglTexture,Oe=H(b),we=ae?i.TEXTURE_CUBE_MAP_POSITIVE_X+G:i.TEXTURE_2D,Ge=b.depthTexture.format===Xi?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(b.depthTexture.format===di)Pt(b)?h.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Ge,we,le,0,Oe):i.framebufferTexture2D(i.FRAMEBUFFER,Ge,we,le,0);else if(b.depthTexture.format===Xi)Pt(b)?h.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Ge,we,le,0,Oe):i.framebufferTexture2D(i.FRAMEBUFFER,Ge,we,le,0);else throw new Error("Unknown depthTexture format")}function je(U){const b=n.get(U),G=U.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==U.depthTexture){const ae=U.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),ae){const de=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,ae.removeEventListener("dispose",de)};ae.addEventListener("dispose",de),b.__depthDisposeCallback=de}b.__boundDepthTexture=ae}if(U.depthTexture&&!b.__autoAllocateDepthBuffer)if(G)for(let ae=0;ae<6;ae++)We(b.__webglFramebuffer[ae],U,ae);else{const ae=U.texture.mipmaps;ae&&ae.length>0?We(b.__webglFramebuffer[0],U,0):We(b.__webglFramebuffer,U,0)}else if(G){b.__webglDepthbuffer=[];for(let ae=0;ae<6;ae++)if(t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer[ae]),b.__webglDepthbuffer[ae]===void 0)b.__webglDepthbuffer[ae]=i.createRenderbuffer(),Me(b.__webglDepthbuffer[ae],U,!1);else{const de=U.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,le=b.__webglDepthbuffer[ae];i.bindRenderbuffer(i.RENDERBUFFER,le),i.framebufferRenderbuffer(i.FRAMEBUFFER,de,i.RENDERBUFFER,le)}}else{const ae=U.texture.mipmaps;if(ae&&ae.length>0?t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=i.createRenderbuffer(),Me(b.__webglDepthbuffer,U,!1);else{const de=U.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,le=b.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,le),i.framebufferRenderbuffer(i.FRAMEBUFFER,de,i.RENDERBUFFER,le)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Tt(U,b,G){const ae=n.get(U);b!==void 0&&se(ae.__webglFramebuffer,U,U.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),G!==void 0&&je(U)}function dt(U){const b=U.texture,G=n.get(U),ae=n.get(b);U.addEventListener("dispose",V);const de=U.textures,le=U.isWebGLCubeRenderTarget===!0,Oe=de.length>1;if(Oe||(ae.__webglTexture===void 0&&(ae.__webglTexture=i.createTexture()),ae.__version=b.version,c.memory.textures++),le){G.__webglFramebuffer=[];for(let we=0;we<6;we++)if(b.mipmaps&&b.mipmaps.length>0){G.__webglFramebuffer[we]=[];for(let Ge=0;Ge<b.mipmaps.length;Ge++)G.__webglFramebuffer[we][Ge]=i.createFramebuffer()}else G.__webglFramebuffer[we]=i.createFramebuffer()}else{if(b.mipmaps&&b.mipmaps.length>0){G.__webglFramebuffer=[];for(let we=0;we<b.mipmaps.length;we++)G.__webglFramebuffer[we]=i.createFramebuffer()}else G.__webglFramebuffer=i.createFramebuffer();if(Oe)for(let we=0,Ge=de.length;we<Ge;we++){const Xe=n.get(de[we]);Xe.__webglTexture===void 0&&(Xe.__webglTexture=i.createTexture(),c.memory.textures++)}if(U.samples>0&&Pt(U)===!1){G.__webglMultisampledFramebuffer=i.createFramebuffer(),G.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let we=0;we<de.length;we++){const Ge=de[we];G.__webglColorRenderbuffer[we]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,G.__webglColorRenderbuffer[we]);const Xe=o.convert(Ge.format,Ge.colorSpace),xe=o.convert(Ge.type),Ee=F(Ge.internalFormat,Xe,xe,Ge.colorSpace,U.isXRRenderTarget===!0),ke=H(U);i.renderbufferStorageMultisample(i.RENDERBUFFER,ke,Ee,U.width,U.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+we,i.RENDERBUFFER,G.__webglColorRenderbuffer[we])}i.bindRenderbuffer(i.RENDERBUFFER,null),U.depthBuffer&&(G.__webglDepthRenderbuffer=i.createRenderbuffer(),Me(G.__webglDepthRenderbuffer,U,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(le){t.bindTexture(i.TEXTURE_CUBE_MAP,ae.__webglTexture),Le(i.TEXTURE_CUBE_MAP,b);for(let we=0;we<6;we++)if(b.mipmaps&&b.mipmaps.length>0)for(let Ge=0;Ge<b.mipmaps.length;Ge++)se(G.__webglFramebuffer[we][Ge],U,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+we,Ge);else se(G.__webglFramebuffer[we],U,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+we,0);S(b)&&y(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Oe){for(let we=0,Ge=de.length;we<Ge;we++){const Xe=de[we],xe=n.get(Xe);let Ee=i.TEXTURE_2D;(U.isWebGL3DRenderTarget||U.isWebGLArrayRenderTarget)&&(Ee=U.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(Ee,xe.__webglTexture),Le(Ee,Xe),se(G.__webglFramebuffer,U,Xe,i.COLOR_ATTACHMENT0+we,Ee,0),S(Xe)&&y(Ee)}t.unbindTexture()}else{let we=i.TEXTURE_2D;if((U.isWebGL3DRenderTarget||U.isWebGLArrayRenderTarget)&&(we=U.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(we,ae.__webglTexture),Le(we,b),b.mipmaps&&b.mipmaps.length>0)for(let Ge=0;Ge<b.mipmaps.length;Ge++)se(G.__webglFramebuffer[Ge],U,b,i.COLOR_ATTACHMENT0,we,Ge);else se(G.__webglFramebuffer,U,b,i.COLOR_ATTACHMENT0,we,0);S(b)&&y(we),t.unbindTexture()}U.depthBuffer&&je(U)}function mt(U){const b=U.textures;for(let G=0,ae=b.length;G<ae;G++){const de=b[G];if(S(de)){const le=D(U),Oe=n.get(de).__webglTexture;t.bindTexture(le,Oe),y(le),t.unbindTexture()}}}const Mt=[],tt=[];function kt(U){if(U.samples>0){if(Pt(U)===!1){const b=U.textures,G=U.width,ae=U.height;let de=i.COLOR_BUFFER_BIT;const le=U.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Oe=n.get(U),we=b.length>1;if(we)for(let Xe=0;Xe<b.length;Xe++)t.bindFramebuffer(i.FRAMEBUFFER,Oe.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Xe,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Oe.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Xe,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Oe.__webglMultisampledFramebuffer);const Ge=U.texture.mipmaps;Ge&&Ge.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Oe.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Oe.__webglFramebuffer);for(let Xe=0;Xe<b.length;Xe++){if(U.resolveDepthBuffer&&(U.depthBuffer&&(de|=i.DEPTH_BUFFER_BIT),U.stencilBuffer&&U.resolveStencilBuffer&&(de|=i.STENCIL_BUFFER_BIT)),we){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Oe.__webglColorRenderbuffer[Xe]);const xe=n.get(b[Xe]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,xe,0)}i.blitFramebuffer(0,0,G,ae,0,0,G,ae,de,i.NEAREST),f===!0&&(Mt.length=0,tt.length=0,Mt.push(i.COLOR_ATTACHMENT0+Xe),U.depthBuffer&&U.resolveDepthBuffer===!1&&(Mt.push(le),tt.push(le),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,tt)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Mt))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),we)for(let Xe=0;Xe<b.length;Xe++){t.bindFramebuffer(i.FRAMEBUFFER,Oe.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Xe,i.RENDERBUFFER,Oe.__webglColorRenderbuffer[Xe]);const xe=n.get(b[Xe]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Oe.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Xe,i.TEXTURE_2D,xe,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Oe.__webglMultisampledFramebuffer)}else if(U.depthBuffer&&U.resolveDepthBuffer===!1&&f){const b=U.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[b])}}}function H(U){return Math.min(s.maxSamples,U.samples)}function Pt(U){const b=n.get(U);return U.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function ft(U){const b=c.render.frame;p.get(U)!==b&&(p.set(U,b),U.update())}function gt(U,b){const G=U.colorSpace,ae=U.format,de=U.type;return U.isCompressedTexture===!0||U.isVideoTexture===!0||G!==Er&&G!==Ei&&(St.getTransfer(G)===Ct?(ae!==Fn||de!==vn)&&qe("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):yt("WebGLTextures: Unsupported texture color space:",G)),b}function Ue(U){return typeof HTMLImageElement<"u"&&U instanceof HTMLImageElement?(d.width=U.naturalWidth||U.width,d.height=U.naturalHeight||U.height):typeof VideoFrame<"u"&&U instanceof VideoFrame?(d.width=U.displayWidth,d.height=U.displayHeight):(d.width=U.width,d.height=U.height),d}this.allocateTextureUnit=ee,this.resetTextureUnits=Y,this.setTexture2D=ne,this.setTexture2DArray=Z,this.setTexture3D=ie,this.setTextureCube=pe,this.rebindTextures=Tt,this.setupRenderTarget=dt,this.updateRenderTargetMipmap=mt,this.updateMultisampleRenderTarget=kt,this.setupDepthRenderbuffer=je,this.setupFrameBufferTexture=se,this.useMultisampledRTT=Pt,this.isReversedDepthBuffer=function(){return t.buffers.depth.getReversed()}}function mE(i,e){function t(n,s=Ei){let o;const c=St.getTransfer(s);if(n===vn)return i.UNSIGNED_BYTE;if(n===wl)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Tl)return i.UNSIGNED_SHORT_5_5_5_1;if(n===ph)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===mh)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===dh)return i.BYTE;if(n===fh)return i.SHORT;if(n===Xr)return i.UNSIGNED_SHORT;if(n===bl)return i.INT;if(n===qn)return i.UNSIGNED_INT;if(n===Wn)return i.FLOAT;if(n===hi)return i.HALF_FLOAT;if(n===_h)return i.ALPHA;if(n===gh)return i.RGB;if(n===Fn)return i.RGBA;if(n===di)return i.DEPTH_COMPONENT;if(n===Xi)return i.DEPTH_STENCIL;if(n===vh)return i.RED;if(n===Al)return i.RED_INTEGER;if(n===Sr)return i.RG;if(n===Cl)return i.RG_INTEGER;if(n===Rl)return i.RGBA_INTEGER;if(n===Zs||n===Js||n===Qs||n===ea)if(c===Ct)if(o=e.get("WEBGL_compressed_texture_s3tc_srgb"),o!==null){if(n===Zs)return o.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Js)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Qs)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ea)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(o=e.get("WEBGL_compressed_texture_s3tc"),o!==null){if(n===Zs)return o.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Js)return o.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Qs)return o.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ea)return o.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Oo||n===ko||n===Bo||n===zo)if(o=e.get("WEBGL_compressed_texture_pvrtc"),o!==null){if(n===Oo)return o.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===ko)return o.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Bo)return o.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===zo)return o.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Vo||n===Ho||n===Go||n===Wo||n===$o||n===Xo||n===jo)if(o=e.get("WEBGL_compressed_texture_etc"),o!==null){if(n===Vo||n===Ho)return c===Ct?o.COMPRESSED_SRGB8_ETC2:o.COMPRESSED_RGB8_ETC2;if(n===Go)return c===Ct?o.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:o.COMPRESSED_RGBA8_ETC2_EAC;if(n===Wo)return o.COMPRESSED_R11_EAC;if(n===$o)return o.COMPRESSED_SIGNED_R11_EAC;if(n===Xo)return o.COMPRESSED_RG11_EAC;if(n===jo)return o.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===qo||n===Yo||n===Ko||n===Zo||n===Jo||n===Qo||n===el||n===tl||n===nl||n===il||n===rl||n===sl||n===al||n===ol)if(o=e.get("WEBGL_compressed_texture_astc"),o!==null){if(n===qo)return c===Ct?o.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:o.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Yo)return c===Ct?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:o.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Ko)return c===Ct?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:o.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Zo)return c===Ct?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:o.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Jo)return c===Ct?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:o.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Qo)return c===Ct?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:o.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===el)return c===Ct?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:o.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===tl)return c===Ct?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:o.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===nl)return c===Ct?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:o.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===il)return c===Ct?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:o.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===rl)return c===Ct?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:o.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===sl)return c===Ct?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:o.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===al)return c===Ct?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:o.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===ol)return c===Ct?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:o.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ll||n===cl||n===ul)if(o=e.get("EXT_texture_compression_bptc"),o!==null){if(n===ll)return c===Ct?o.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:o.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===cl)return o.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===ul)return o.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===hl||n===dl||n===fl||n===pl)if(o=e.get("EXT_texture_compression_rgtc"),o!==null){if(n===hl)return o.COMPRESSED_RED_RGTC1_EXT;if(n===dl)return o.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===fl)return o.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===pl)return o.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===jr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}const _E=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,gE=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class vE{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const n=new Ah(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new Kn({vertexShader:_E,fragmentShader:gE,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Tn(new ts(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class xE extends Zi{constructor(e,t){super();const n=this;let s=null,o=1,c=null,h="local-floor",f=1,d=null,p=null,g=null,_=null,x=null,E=null;const T=typeof XRWebGLBinding<"u",S=new vE,y={},D=t.getContextAttributes();let F=null,I=null;const z=[],P=[],V=new Qe;let C=null;const L=new wn;L.viewport=new Bt;const O=new wn;O.viewport=new Bt;const B=[L,O],Y=new Cv;let ee=null,K=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(ce){let ye=z[ce];return ye===void 0&&(ye=new Xa,z[ce]=ye),ye.getTargetRaySpace()},this.getControllerGrip=function(ce){let ye=z[ce];return ye===void 0&&(ye=new Xa,z[ce]=ye),ye.getGripSpace()},this.getHand=function(ce){let ye=z[ce];return ye===void 0&&(ye=new Xa,z[ce]=ye),ye.getHandSpace()};function ne(ce){const ye=P.indexOf(ce.inputSource);if(ye===-1)return;const se=z[ye];se!==void 0&&(se.update(ce.inputSource,ce.frame,d||c),se.dispatchEvent({type:ce.type,data:ce.inputSource}))}function Z(){s.removeEventListener("select",ne),s.removeEventListener("selectstart",ne),s.removeEventListener("selectend",ne),s.removeEventListener("squeeze",ne),s.removeEventListener("squeezestart",ne),s.removeEventListener("squeezeend",ne),s.removeEventListener("end",Z),s.removeEventListener("inputsourceschange",ie);for(let ce=0;ce<z.length;ce++){const ye=P[ce];ye!==null&&(P[ce]=null,z[ce].disconnect(ye))}ee=null,K=null,S.reset();for(const ce in y)delete y[ce];e.setRenderTarget(F),x=null,_=null,g=null,s=null,I=null,ct.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(V.width,V.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(ce){o=ce,n.isPresenting===!0&&qe("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(ce){h=ce,n.isPresenting===!0&&qe("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return d||c},this.setReferenceSpace=function(ce){d=ce},this.getBaseLayer=function(){return _!==null?_:x},this.getBinding=function(){return g===null&&T&&(g=new XRWebGLBinding(s,t)),g},this.getFrame=function(){return E},this.getSession=function(){return s},this.setSession=async function(ce){if(s=ce,s!==null){if(F=e.getRenderTarget(),s.addEventListener("select",ne),s.addEventListener("selectstart",ne),s.addEventListener("selectend",ne),s.addEventListener("squeeze",ne),s.addEventListener("squeezestart",ne),s.addEventListener("squeezeend",ne),s.addEventListener("end",Z),s.addEventListener("inputsourceschange",ie),D.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(V),T&&"createProjectionLayer"in XRWebGLBinding.prototype){let se=null,Me=null,We=null;D.depth&&(We=D.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,se=D.stencil?Xi:di,Me=D.stencil?jr:qn);const je={colorFormat:t.RGBA8,depthFormat:We,scaleFactor:o};g=this.getBinding(),_=g.createProjectionLayer(je),s.updateRenderState({layers:[_]}),e.setPixelRatio(1),e.setSize(_.textureWidth,_.textureHeight,!1),I=new jn(_.textureWidth,_.textureHeight,{format:Fn,type:vn,depthTexture:new Yr(_.textureWidth,_.textureHeight,Me,void 0,void 0,void 0,void 0,void 0,void 0,se),stencilBuffer:D.stencil,colorSpace:e.outputColorSpace,samples:D.antialias?4:0,resolveDepthBuffer:_.ignoreDepthValues===!1,resolveStencilBuffer:_.ignoreDepthValues===!1})}else{const se={antialias:D.antialias,alpha:!0,depth:D.depth,stencil:D.stencil,framebufferScaleFactor:o};x=new XRWebGLLayer(s,t,se),s.updateRenderState({baseLayer:x}),e.setPixelRatio(1),e.setSize(x.framebufferWidth,x.framebufferHeight,!1),I=new jn(x.framebufferWidth,x.framebufferHeight,{format:Fn,type:vn,colorSpace:e.outputColorSpace,stencilBuffer:D.stencil,resolveDepthBuffer:x.ignoreDepthValues===!1,resolveStencilBuffer:x.ignoreDepthValues===!1})}I.isXRRenderTarget=!0,this.setFoveation(f),d=null,c=await s.requestReferenceSpace(h),ct.setContext(s),ct.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return S.getDepthTexture()};function ie(ce){for(let ye=0;ye<ce.removed.length;ye++){const se=ce.removed[ye],Me=P.indexOf(se);Me>=0&&(P[Me]=null,z[Me].disconnect(se))}for(let ye=0;ye<ce.added.length;ye++){const se=ce.added[ye];let Me=P.indexOf(se);if(Me===-1){for(let je=0;je<z.length;je++)if(je>=P.length){P.push(se),Me=je;break}else if(P[je]===null){P[je]=se,Me=je;break}if(Me===-1)break}const We=z[Me];We&&We.connect(se)}}const pe=new X,ve=new X;function De(ce,ye,se){pe.setFromMatrixPosition(ye.matrixWorld),ve.setFromMatrixPosition(se.matrixWorld);const Me=pe.distanceTo(ve),We=ye.projectionMatrix.elements,je=se.projectionMatrix.elements,Tt=We[14]/(We[10]-1),dt=We[14]/(We[10]+1),mt=(We[9]+1)/We[5],Mt=(We[9]-1)/We[5],tt=(We[8]-1)/We[0],kt=(je[8]+1)/je[0],H=Tt*tt,Pt=Tt*kt,ft=Me/(-tt+kt),gt=ft*-tt;if(ye.matrixWorld.decompose(ce.position,ce.quaternion,ce.scale),ce.translateX(gt),ce.translateZ(ft),ce.matrixWorld.compose(ce.position,ce.quaternion,ce.scale),ce.matrixWorldInverse.copy(ce.matrixWorld).invert(),We[10]===-1)ce.projectionMatrix.copy(ye.projectionMatrix),ce.projectionMatrixInverse.copy(ye.projectionMatrixInverse);else{const Ue=Tt+ft,U=dt+ft,b=H-gt,G=Pt+(Me-gt),ae=mt*dt/U*Ue,de=Mt*dt/U*Ue;ce.projectionMatrix.makePerspective(b,G,ae,de,Ue,U),ce.projectionMatrixInverse.copy(ce.projectionMatrix).invert()}}function Ne(ce,ye){ye===null?ce.matrixWorld.copy(ce.matrix):ce.matrixWorld.multiplyMatrices(ye.matrixWorld,ce.matrix),ce.matrixWorldInverse.copy(ce.matrixWorld).invert()}this.updateCamera=function(ce){if(s===null)return;let ye=ce.near,se=ce.far;S.texture!==null&&(S.depthNear>0&&(ye=S.depthNear),S.depthFar>0&&(se=S.depthFar)),Y.near=O.near=L.near=ye,Y.far=O.far=L.far=se,(ee!==Y.near||K!==Y.far)&&(s.updateRenderState({depthNear:Y.near,depthFar:Y.far}),ee=Y.near,K=Y.far),Y.layers.mask=ce.layers.mask|6,L.layers.mask=Y.layers.mask&-5,O.layers.mask=Y.layers.mask&-3;const Me=ce.parent,We=Y.cameras;Ne(Y,Me);for(let je=0;je<We.length;je++)Ne(We[je],Me);We.length===2?De(Y,L,O):Y.projectionMatrix.copy(L.projectionMatrix),Le(ce,Y,Me)};function Le(ce,ye,se){se===null?ce.matrix.copy(ye.matrixWorld):(ce.matrix.copy(se.matrixWorld),ce.matrix.invert(),ce.matrix.multiply(ye.matrixWorld)),ce.matrix.decompose(ce.position,ce.quaternion,ce.scale),ce.updateMatrixWorld(!0),ce.projectionMatrix.copy(ye.projectionMatrix),ce.projectionMatrixInverse.copy(ye.projectionMatrixInverse),ce.isPerspectiveCamera&&(ce.fov=ml*2*Math.atan(1/ce.projectionMatrix.elements[5]),ce.zoom=1)}this.getCamera=function(){return Y},this.getFoveation=function(){if(!(_===null&&x===null))return f},this.setFoveation=function(ce){f=ce,_!==null&&(_.fixedFoveation=ce),x!==null&&x.fixedFoveation!==void 0&&(x.fixedFoveation=ce)},this.hasDepthSensing=function(){return S.texture!==null},this.getDepthSensingMesh=function(){return S.getMesh(Y)},this.getCameraTexture=function(ce){return y[ce]};let Ke=null;function et(ce,ye){if(p=ye.getViewerPose(d||c),E=ye,p!==null){const se=p.views;x!==null&&(e.setRenderTargetFramebuffer(I,x.framebuffer),e.setRenderTarget(I));let Me=!1;se.length!==Y.cameras.length&&(Y.cameras.length=0,Me=!0);for(let dt=0;dt<se.length;dt++){const mt=se[dt];let Mt=null;if(x!==null)Mt=x.getViewport(mt);else{const kt=g.getViewSubImage(_,mt);Mt=kt.viewport,dt===0&&(e.setRenderTargetTextures(I,kt.colorTexture,kt.depthStencilTexture),e.setRenderTarget(I))}let tt=B[dt];tt===void 0&&(tt=new wn,tt.layers.enable(dt),tt.viewport=new Bt,B[dt]=tt),tt.matrix.fromArray(mt.transform.matrix),tt.matrix.decompose(tt.position,tt.quaternion,tt.scale),tt.projectionMatrix.fromArray(mt.projectionMatrix),tt.projectionMatrixInverse.copy(tt.projectionMatrix).invert(),tt.viewport.set(Mt.x,Mt.y,Mt.width,Mt.height),dt===0&&(Y.matrix.copy(tt.matrix),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale)),Me===!0&&Y.cameras.push(tt)}const We=s.enabledFeatures;if(We&&We.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&T){g=n.getBinding();const dt=g.getDepthInformation(se[0]);dt&&dt.isValid&&dt.texture&&S.init(dt,s.renderState)}if(We&&We.includes("camera-access")&&T){e.state.unbindTexture(),g=n.getBinding();for(let dt=0;dt<se.length;dt++){const mt=se[dt].camera;if(mt){let Mt=y[mt];Mt||(Mt=new Ah,y[mt]=Mt);const tt=g.getCameraImage(mt);Mt.sourceTexture=tt}}}}for(let se=0;se<z.length;se++){const Me=P[se],We=z[se];Me!==null&&We!==void 0&&We.update(Me,ye,d||c)}Ke&&Ke(ce,ye),ye.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ye}),E=null}const ct=new Lh;ct.setAnimationLoop(et),this.setAnimationLoop=function(ce){Ke=ce},this.dispose=function(){}}}const Vi=new Yn,yE=new Ot;function SE(i,e){function t(S,y){S.matrixAutoUpdate===!0&&S.updateMatrix(),y.value.copy(S.matrix)}function n(S,y){y.color.getRGB(S.fogColor.value,Ch(i)),y.isFog?(S.fogNear.value=y.near,S.fogFar.value=y.far):y.isFogExp2&&(S.fogDensity.value=y.density)}function s(S,y,D,F,I){y.isMeshBasicMaterial?o(S,y):y.isMeshLambertMaterial?(o(S,y),y.envMap&&(S.envMapIntensity.value=y.envMapIntensity)):y.isMeshToonMaterial?(o(S,y),g(S,y)):y.isMeshPhongMaterial?(o(S,y),p(S,y),y.envMap&&(S.envMapIntensity.value=y.envMapIntensity)):y.isMeshStandardMaterial?(o(S,y),_(S,y),y.isMeshPhysicalMaterial&&x(S,y,I)):y.isMeshMatcapMaterial?(o(S,y),E(S,y)):y.isMeshDepthMaterial?o(S,y):y.isMeshDistanceMaterial?(o(S,y),T(S,y)):y.isMeshNormalMaterial?o(S,y):y.isLineBasicMaterial?(c(S,y),y.isLineDashedMaterial&&h(S,y)):y.isPointsMaterial?f(S,y,D,F):y.isSpriteMaterial?d(S,y):y.isShadowMaterial?(S.color.value.copy(y.color),S.opacity.value=y.opacity):y.isShaderMaterial&&(y.uniformsNeedUpdate=!1)}function o(S,y){S.opacity.value=y.opacity,y.color&&S.diffuse.value.copy(y.color),y.emissive&&S.emissive.value.copy(y.emissive).multiplyScalar(y.emissiveIntensity),y.map&&(S.map.value=y.map,t(y.map,S.mapTransform)),y.alphaMap&&(S.alphaMap.value=y.alphaMap,t(y.alphaMap,S.alphaMapTransform)),y.bumpMap&&(S.bumpMap.value=y.bumpMap,t(y.bumpMap,S.bumpMapTransform),S.bumpScale.value=y.bumpScale,y.side===mn&&(S.bumpScale.value*=-1)),y.normalMap&&(S.normalMap.value=y.normalMap,t(y.normalMap,S.normalMapTransform),S.normalScale.value.copy(y.normalScale),y.side===mn&&S.normalScale.value.negate()),y.displacementMap&&(S.displacementMap.value=y.displacementMap,t(y.displacementMap,S.displacementMapTransform),S.displacementScale.value=y.displacementScale,S.displacementBias.value=y.displacementBias),y.emissiveMap&&(S.emissiveMap.value=y.emissiveMap,t(y.emissiveMap,S.emissiveMapTransform)),y.specularMap&&(S.specularMap.value=y.specularMap,t(y.specularMap,S.specularMapTransform)),y.alphaTest>0&&(S.alphaTest.value=y.alphaTest);const D=e.get(y),F=D.envMap,I=D.envMapRotation;F&&(S.envMap.value=F,Vi.copy(I),Vi.x*=-1,Vi.y*=-1,Vi.z*=-1,F.isCubeTexture&&F.isRenderTargetTexture===!1&&(Vi.y*=-1,Vi.z*=-1),S.envMapRotation.value.setFromMatrix4(yE.makeRotationFromEuler(Vi)),S.flipEnvMap.value=F.isCubeTexture&&F.isRenderTargetTexture===!1?-1:1,S.reflectivity.value=y.reflectivity,S.ior.value=y.ior,S.refractionRatio.value=y.refractionRatio),y.lightMap&&(S.lightMap.value=y.lightMap,S.lightMapIntensity.value=y.lightMapIntensity,t(y.lightMap,S.lightMapTransform)),y.aoMap&&(S.aoMap.value=y.aoMap,S.aoMapIntensity.value=y.aoMapIntensity,t(y.aoMap,S.aoMapTransform))}function c(S,y){S.diffuse.value.copy(y.color),S.opacity.value=y.opacity,y.map&&(S.map.value=y.map,t(y.map,S.mapTransform))}function h(S,y){S.dashSize.value=y.dashSize,S.totalSize.value=y.dashSize+y.gapSize,S.scale.value=y.scale}function f(S,y,D,F){S.diffuse.value.copy(y.color),S.opacity.value=y.opacity,S.size.value=y.size*D,S.scale.value=F*.5,y.map&&(S.map.value=y.map,t(y.map,S.uvTransform)),y.alphaMap&&(S.alphaMap.value=y.alphaMap,t(y.alphaMap,S.alphaMapTransform)),y.alphaTest>0&&(S.alphaTest.value=y.alphaTest)}function d(S,y){S.diffuse.value.copy(y.color),S.opacity.value=y.opacity,S.rotation.value=y.rotation,y.map&&(S.map.value=y.map,t(y.map,S.mapTransform)),y.alphaMap&&(S.alphaMap.value=y.alphaMap,t(y.alphaMap,S.alphaMapTransform)),y.alphaTest>0&&(S.alphaTest.value=y.alphaTest)}function p(S,y){S.specular.value.copy(y.specular),S.shininess.value=Math.max(y.shininess,1e-4)}function g(S,y){y.gradientMap&&(S.gradientMap.value=y.gradientMap)}function _(S,y){S.metalness.value=y.metalness,y.metalnessMap&&(S.metalnessMap.value=y.metalnessMap,t(y.metalnessMap,S.metalnessMapTransform)),S.roughness.value=y.roughness,y.roughnessMap&&(S.roughnessMap.value=y.roughnessMap,t(y.roughnessMap,S.roughnessMapTransform)),y.envMap&&(S.envMapIntensity.value=y.envMapIntensity)}function x(S,y,D){S.ior.value=y.ior,y.sheen>0&&(S.sheenColor.value.copy(y.sheenColor).multiplyScalar(y.sheen),S.sheenRoughness.value=y.sheenRoughness,y.sheenColorMap&&(S.sheenColorMap.value=y.sheenColorMap,t(y.sheenColorMap,S.sheenColorMapTransform)),y.sheenRoughnessMap&&(S.sheenRoughnessMap.value=y.sheenRoughnessMap,t(y.sheenRoughnessMap,S.sheenRoughnessMapTransform))),y.clearcoat>0&&(S.clearcoat.value=y.clearcoat,S.clearcoatRoughness.value=y.clearcoatRoughness,y.clearcoatMap&&(S.clearcoatMap.value=y.clearcoatMap,t(y.clearcoatMap,S.clearcoatMapTransform)),y.clearcoatRoughnessMap&&(S.clearcoatRoughnessMap.value=y.clearcoatRoughnessMap,t(y.clearcoatRoughnessMap,S.clearcoatRoughnessMapTransform)),y.clearcoatNormalMap&&(S.clearcoatNormalMap.value=y.clearcoatNormalMap,t(y.clearcoatNormalMap,S.clearcoatNormalMapTransform),S.clearcoatNormalScale.value.copy(y.clearcoatNormalScale),y.side===mn&&S.clearcoatNormalScale.value.negate())),y.dispersion>0&&(S.dispersion.value=y.dispersion),y.iridescence>0&&(S.iridescence.value=y.iridescence,S.iridescenceIOR.value=y.iridescenceIOR,S.iridescenceThicknessMinimum.value=y.iridescenceThicknessRange[0],S.iridescenceThicknessMaximum.value=y.iridescenceThicknessRange[1],y.iridescenceMap&&(S.iridescenceMap.value=y.iridescenceMap,t(y.iridescenceMap,S.iridescenceMapTransform)),y.iridescenceThicknessMap&&(S.iridescenceThicknessMap.value=y.iridescenceThicknessMap,t(y.iridescenceThicknessMap,S.iridescenceThicknessMapTransform))),y.transmission>0&&(S.transmission.value=y.transmission,S.transmissionSamplerMap.value=D.texture,S.transmissionSamplerSize.value.set(D.width,D.height),y.transmissionMap&&(S.transmissionMap.value=y.transmissionMap,t(y.transmissionMap,S.transmissionMapTransform)),S.thickness.value=y.thickness,y.thicknessMap&&(S.thicknessMap.value=y.thicknessMap,t(y.thicknessMap,S.thicknessMapTransform)),S.attenuationDistance.value=y.attenuationDistance,S.attenuationColor.value.copy(y.attenuationColor)),y.anisotropy>0&&(S.anisotropyVector.value.set(y.anisotropy*Math.cos(y.anisotropyRotation),y.anisotropy*Math.sin(y.anisotropyRotation)),y.anisotropyMap&&(S.anisotropyMap.value=y.anisotropyMap,t(y.anisotropyMap,S.anisotropyMapTransform))),S.specularIntensity.value=y.specularIntensity,S.specularColor.value.copy(y.specularColor),y.specularColorMap&&(S.specularColorMap.value=y.specularColorMap,t(y.specularColorMap,S.specularColorMapTransform)),y.specularIntensityMap&&(S.specularIntensityMap.value=y.specularIntensityMap,t(y.specularIntensityMap,S.specularIntensityMapTransform))}function E(S,y){y.matcap&&(S.matcap.value=y.matcap)}function T(S,y){const D=e.get(y).light;S.referencePosition.value.setFromMatrixPosition(D.matrixWorld),S.nearDistance.value=D.shadow.camera.near,S.farDistance.value=D.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function EE(i,e,t,n){let s={},o={},c=[];const h=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function f(D,F){const I=F.program;n.uniformBlockBinding(D,I)}function d(D,F){let I=s[D.id];I===void 0&&(E(D),I=p(D),s[D.id]=I,D.addEventListener("dispose",S));const z=F.program;n.updateUBOMapping(D,z);const P=e.render.frame;o[D.id]!==P&&(_(D),o[D.id]=P)}function p(D){const F=g();D.__bindingPointIndex=F;const I=i.createBuffer(),z=D.__size,P=D.usage;return i.bindBuffer(i.UNIFORM_BUFFER,I),i.bufferData(i.UNIFORM_BUFFER,z,P),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,F,I),I}function g(){for(let D=0;D<h;D++)if(c.indexOf(D)===-1)return c.push(D),D;return yt("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function _(D){const F=s[D.id],I=D.uniforms,z=D.__cache;i.bindBuffer(i.UNIFORM_BUFFER,F);for(let P=0,V=I.length;P<V;P++){const C=Array.isArray(I[P])?I[P]:[I[P]];for(let L=0,O=C.length;L<O;L++){const B=C[L];if(x(B,P,L,z)===!0){const Y=B.__offset,ee=Array.isArray(B.value)?B.value:[B.value];let K=0;for(let ne=0;ne<ee.length;ne++){const Z=ee[ne],ie=T(Z);typeof Z=="number"||typeof Z=="boolean"?(B.__data[0]=Z,i.bufferSubData(i.UNIFORM_BUFFER,Y+K,B.__data)):Z.isMatrix3?(B.__data[0]=Z.elements[0],B.__data[1]=Z.elements[1],B.__data[2]=Z.elements[2],B.__data[3]=0,B.__data[4]=Z.elements[3],B.__data[5]=Z.elements[4],B.__data[6]=Z.elements[5],B.__data[7]=0,B.__data[8]=Z.elements[6],B.__data[9]=Z.elements[7],B.__data[10]=Z.elements[8],B.__data[11]=0):(Z.toArray(B.__data,K),K+=ie.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,Y,B.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function x(D,F,I,z){const P=D.value,V=F+"_"+I;if(z[V]===void 0)return typeof P=="number"||typeof P=="boolean"?z[V]=P:z[V]=P.clone(),!0;{const C=z[V];if(typeof P=="number"||typeof P=="boolean"){if(C!==P)return z[V]=P,!0}else if(C.equals(P)===!1)return C.copy(P),!0}return!1}function E(D){const F=D.uniforms;let I=0;const z=16;for(let V=0,C=F.length;V<C;V++){const L=Array.isArray(F[V])?F[V]:[F[V]];for(let O=0,B=L.length;O<B;O++){const Y=L[O],ee=Array.isArray(Y.value)?Y.value:[Y.value];for(let K=0,ne=ee.length;K<ne;K++){const Z=ee[K],ie=T(Z),pe=I%z,ve=pe%ie.boundary,De=pe+ve;I+=ve,De!==0&&z-De<ie.storage&&(I+=z-De),Y.__data=new Float32Array(ie.storage/Float32Array.BYTES_PER_ELEMENT),Y.__offset=I,I+=ie.storage}}}const P=I%z;return P>0&&(I+=z-P),D.__size=I,D.__cache={},this}function T(D){const F={boundary:0,storage:0};return typeof D=="number"||typeof D=="boolean"?(F.boundary=4,F.storage=4):D.isVector2?(F.boundary=8,F.storage=8):D.isVector3||D.isColor?(F.boundary=16,F.storage=12):D.isVector4?(F.boundary=16,F.storage=16):D.isMatrix3?(F.boundary=48,F.storage=48):D.isMatrix4?(F.boundary=64,F.storage=64):D.isTexture?qe("WebGLRenderer: Texture samplers can not be part of an uniforms group."):qe("WebGLRenderer: Unsupported uniform value type.",D),F}function S(D){const F=D.target;F.removeEventListener("dispose",S);const I=c.indexOf(F.__bindingPointIndex);c.splice(I,1),i.deleteBuffer(s[F.id]),delete s[F.id],delete o[F.id]}function y(){for(const D in s)i.deleteBuffer(s[D]);c=[],s={},o={}}return{bind:f,update:d,dispose:y}}const ME=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Hn=null;function bE(){return Hn===null&&(Hn=new ov(ME,16,16,Sr,hi),Hn.name="DFG_LUT",Hn.minFilter=sn,Hn.magFilter=sn,Hn.wrapS=li,Hn.wrapT=li,Hn.generateMipmaps=!1,Hn.needsUpdate=!0),Hn}class wE{constructor(e={}){const{canvas:t=Og(),context:n=null,depth:s=!0,stencil:o=!1,alpha:c=!1,antialias:h=!1,premultipliedAlpha:f=!0,preserveDrawingBuffer:d=!1,powerPreference:p="default",failIfMajorPerformanceCaveat:g=!1,reversedDepthBuffer:_=!1,outputBufferType:x=vn}=e;this.isWebGLRenderer=!0;let E;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");E=n.getContextAttributes().alpha}else E=c;const T=x,S=new Set([Rl,Cl,Al]),y=new Set([vn,qn,Xr,jr,wl,Tl]),D=new Uint32Array(4),F=new Int32Array(4);let I=null,z=null;const P=[],V=[];let C=null;this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Xn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const L=this;let O=!1;this._outputColorSpace=cn;let B=0,Y=0,ee=null,K=-1,ne=null;const Z=new Bt,ie=new Bt;let pe=null;const ve=new lt(0);let De=0,Ne=t.width,Le=t.height,Ke=1,et=null,ct=null;const ce=new Bt(0,0,Ne,Le),ye=new Bt(0,0,Ne,Le);let se=!1;const Me=new Ul;let We=!1,je=!1;const Tt=new Ot,dt=new X,mt=new Bt,Mt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let tt=!1;function kt(){return ee===null?Ke:1}let H=n;function Pt(R,q){return t.getContext(R,q)}try{const R={alpha:!0,depth:s,stencil:o,antialias:h,premultipliedAlpha:f,preserveDrawingBuffer:d,powerPreference:p,failIfMajorPerformanceCaveat:g};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${El}`),t.addEventListener("webglcontextlost",Ie,!1),t.addEventListener("webglcontextrestored",Ye,!1),t.addEventListener("webglcontextcreationerror",vt,!1),H===null){const q="webgl2";if(H=Pt(q,R),H===null)throw Pt(q)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(R){throw yt("WebGLRenderer: "+R.message),R}let ft,gt,Ue,U,b,G,ae,de,le,Oe,we,Ge,Xe,xe,Ee,ke,Be,Fe,nt,W,Te,Se,Pe;function $(){ft=new wy(H),ft.init(),Te=new mE(H,ft),gt=new gy(H,ft,e,Te),Ue=new fE(H,ft),gt.reversedDepthBuffer&&_&&Ue.buffers.depth.setReversed(!0),U=new Cy(H),b=new QS,G=new pE(H,ft,Ue,b,gt,Te,U),ae=new by(L),de=new Fv(H),Se=new my(H,de),le=new Ty(H,de,U,Se),Oe=new Py(H,le,de,Se,U),Fe=new Ry(H,gt,G),Ee=new vy(b),we=new JS(L,ae,ft,gt,Se,Ee),Ge=new SE(L,b),Xe=new tE,xe=new oE(ft),Be=new py(L,ae,Ue,Oe,E,f),ke=new dE(L,Oe,gt),Pe=new EE(H,U,gt,Ue),nt=new _y(H,ft,U),W=new Ay(H,ft,U),U.programs=we.programs,L.capabilities=gt,L.extensions=ft,L.properties=b,L.renderLists=Xe,L.shadowMap=ke,L.state=Ue,L.info=U}$(),T!==vn&&(C=new Ly(T,t.width,t.height,s,o));const k=new xE(L,H);this.xr=k,this.getContext=function(){return H},this.getContextAttributes=function(){return H.getContextAttributes()},this.forceContextLoss=function(){const R=ft.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){const R=ft.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return Ke},this.setPixelRatio=function(R){R!==void 0&&(Ke=R,this.setSize(Ne,Le,!1))},this.getSize=function(R){return R.set(Ne,Le)},this.setSize=function(R,q,re=!0){if(k.isPresenting){qe("WebGLRenderer: Can't change size while VR device is presenting.");return}Ne=R,Le=q,t.width=Math.floor(R*Ke),t.height=Math.floor(q*Ke),re===!0&&(t.style.width=R+"px",t.style.height=q+"px"),C!==null&&C.setSize(t.width,t.height),this.setViewport(0,0,R,q)},this.getDrawingBufferSize=function(R){return R.set(Ne*Ke,Le*Ke).floor()},this.setDrawingBufferSize=function(R,q,re){Ne=R,Le=q,Ke=re,t.width=Math.floor(R*re),t.height=Math.floor(q*re),this.setViewport(0,0,R,q)},this.setEffects=function(R){if(T===vn){console.error("THREE.WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(R){for(let q=0;q<R.length;q++)if(R[q].isOutputPass===!0){console.warn("THREE.WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}C.setEffects(R||[])},this.getCurrentViewport=function(R){return R.copy(Z)},this.getViewport=function(R){return R.copy(ce)},this.setViewport=function(R,q,re,te){R.isVector4?ce.set(R.x,R.y,R.z,R.w):ce.set(R,q,re,te),Ue.viewport(Z.copy(ce).multiplyScalar(Ke).round())},this.getScissor=function(R){return R.copy(ye)},this.setScissor=function(R,q,re,te){R.isVector4?ye.set(R.x,R.y,R.z,R.w):ye.set(R,q,re,te),Ue.scissor(ie.copy(ye).multiplyScalar(Ke).round())},this.getScissorTest=function(){return se},this.setScissorTest=function(R){Ue.setScissorTest(se=R)},this.setOpaqueSort=function(R){et=R},this.setTransparentSort=function(R){ct=R},this.getClearColor=function(R){return R.copy(Be.getClearColor())},this.setClearColor=function(){Be.setClearColor(...arguments)},this.getClearAlpha=function(){return Be.getClearAlpha()},this.setClearAlpha=function(){Be.setClearAlpha(...arguments)},this.clear=function(R=!0,q=!0,re=!0){let te=0;if(R){let J=!1;if(ee!==null){const Ae=ee.texture.format;J=S.has(Ae)}if(J){const Ae=ee.texture.type,fe=y.has(Ae),Ce=Be.getClearColor(),ze=Be.getClearAlpha(),Ve=Ce.r,Ze=Ce.g,it=Ce.b;fe?(D[0]=Ve,D[1]=Ze,D[2]=it,D[3]=ze,H.clearBufferuiv(H.COLOR,0,D)):(F[0]=Ve,F[1]=Ze,F[2]=it,F[3]=ze,H.clearBufferiv(H.COLOR,0,F))}else te|=H.COLOR_BUFFER_BIT}q&&(te|=H.DEPTH_BUFFER_BIT),re&&(te|=H.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),te!==0&&H.clear(te)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",Ie,!1),t.removeEventListener("webglcontextrestored",Ye,!1),t.removeEventListener("webglcontextcreationerror",vt,!1),Be.dispose(),Xe.dispose(),xe.dispose(),b.dispose(),ae.dispose(),Oe.dispose(),Se.dispose(),Pe.dispose(),we.dispose(),k.dispose(),k.removeEventListener("sessionstart",yn),k.removeEventListener("sessionend",ns),Sn.stop()};function Ie(R){R.preventDefault(),Wc("WebGLRenderer: Context Lost."),O=!0}function Ye(){Wc("WebGLRenderer: Context Restored."),O=!1;const R=U.autoReset,q=ke.enabled,re=ke.autoUpdate,te=ke.needsUpdate,J=ke.type;$(),U.autoReset=R,ke.enabled=q,ke.autoUpdate=re,ke.needsUpdate=te,ke.type=J}function vt(R){yt("WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function ot(R){const q=R.target;q.removeEventListener("dispose",ot),An(q)}function An(R){Gt(R),b.remove(R)}function Gt(R){const q=b.get(R).programs;q!==void 0&&(q.forEach(function(re){we.releaseProgram(re)}),R.isShaderMaterial&&we.releaseShaderCache(R))}this.renderBufferDirect=function(R,q,re,te,J,Ae){q===null&&(q=Mt);const fe=J.isMesh&&J.matrixWorld.determinant()<0,Ce=ya(R,q,re,te,J);Ue.setMaterial(te,fe);let ze=re.index,Ve=1;if(te.wireframe===!0){if(ze=le.getWireframeAttribute(re),ze===void 0)return;Ve=2}const Ze=re.drawRange,it=re.attributes.position;let He=Ze.start*Ve,wt=(Ze.start+Ze.count)*Ve;Ae!==null&&(He=Math.max(He,Ae.start*Ve),wt=Math.min(wt,(Ae.start+Ae.count)*Ve)),ze!==null?(He=Math.max(He,0),wt=Math.min(wt,ze.count)):it!=null&&(He=Math.max(He,0),wt=Math.min(wt,it.count));const Ut=wt-He;if(Ut<0||Ut===1/0)return;Se.setup(J,te,Ce,re,ze);let Nt,Et=nt;if(ze!==null&&(Nt=de.get(ze),Et=W,Et.setIndex(Nt)),J.isMesh)te.wireframe===!0?(Ue.setLineWidth(te.wireframeLinewidth*kt()),Et.setMode(H.LINES)):Et.setMode(H.TRIANGLES);else if(J.isLine){let M=te.linewidth;M===void 0&&(M=1),Ue.setLineWidth(M*kt()),J.isLineSegments?Et.setMode(H.LINES):J.isLineLoop?Et.setMode(H.LINE_LOOP):Et.setMode(H.LINE_STRIP)}else J.isPoints?Et.setMode(H.POINTS):J.isSprite&&Et.setMode(H.TRIANGLES);if(J.isBatchedMesh)if(J._multiDrawInstances!==null)aa("WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Et.renderMultiDrawInstances(J._multiDrawStarts,J._multiDrawCounts,J._multiDrawCount,J._multiDrawInstances);else if(ft.get("WEBGL_multi_draw"))Et.renderMultiDraw(J._multiDrawStarts,J._multiDrawCounts,J._multiDrawCount);else{const M=J._multiDrawStarts,be=J._multiDrawCounts,an=J._multiDrawCount,ut=ze?de.get(ze).bytesPerElement:1,Zt=b.get(te).currentProgram.getUniforms();for(let En=0;En<an;En++)Zt.setValue(H,"_gl_DrawID",En),Et.render(M[En]/ut,be[En])}else if(J.isInstancedMesh)Et.renderInstances(He,Ut,J.count);else if(re.isInstancedBufferGeometry){const M=re._maxInstanceCount!==void 0?re._maxInstanceCount:1/0,be=Math.min(re.instanceCount,M);Et.renderInstances(He,Ut,be)}else Et.render(He,Ut)};function Ri(R,q,re){R.transparent===!0&&R.side===ai&&R.forceSinglePass===!1?(R.side=mn,R.needsUpdate=!0,Qi(R,q,re),R.side=Ci,R.needsUpdate=!0,Qi(R,q,re),R.side=ai):Qi(R,q,re)}this.compile=function(R,q,re=null){re===null&&(re=R),z=xe.get(re),z.init(q),V.push(z),re.traverseVisible(function(J){J.isLight&&J.layers.test(q.layers)&&(z.pushLight(J),J.castShadow&&z.pushShadow(J))}),R!==re&&R.traverseVisible(function(J){J.isLight&&J.layers.test(q.layers)&&(z.pushLight(J),J.castShadow&&z.pushShadow(J))}),z.setupLights();const te=new Set;return R.traverse(function(J){if(!(J.isMesh||J.isPoints||J.isLine||J.isSprite))return;const Ae=J.material;if(Ae)if(Array.isArray(Ae))for(let fe=0;fe<Ae.length;fe++){const Ce=Ae[fe];Ri(Ce,re,J),te.add(Ce)}else Ri(Ae,re,J),te.add(Ae)}),z=V.pop(),te},this.compileAsync=function(R,q,re=null){const te=this.compile(R,q,re);return new Promise(J=>{function Ae(){if(te.forEach(function(fe){b.get(fe).currentProgram.isReady()&&te.delete(fe)}),te.size===0){J(R);return}setTimeout(Ae,10)}ft.get("KHR_parallel_shader_compile")!==null?Ae():setTimeout(Ae,10)})};let Tr=null;function xa(R){Tr&&Tr(R)}function yn(){Sn.stop()}function ns(){Sn.start()}const Sn=new Lh;Sn.setAnimationLoop(xa),typeof self<"u"&&Sn.setContext(self),this.setAnimationLoop=function(R){Tr=R,k.setAnimationLoop(R),R===null?Sn.stop():Sn.start()},k.addEventListener("sessionstart",yn),k.addEventListener("sessionend",ns),this.render=function(R,q){if(q!==void 0&&q.isCamera!==!0){yt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(O===!0)return;const re=k.enabled===!0&&k.isPresenting===!0,te=C!==null&&(ee===null||re)&&C.begin(L,ee);if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),q.parent===null&&q.matrixWorldAutoUpdate===!0&&q.updateMatrixWorld(),k.enabled===!0&&k.isPresenting===!0&&(C===null||C.isCompositing()===!1)&&(k.cameraAutoUpdate===!0&&k.updateCamera(q),q=k.getCamera()),R.isScene===!0&&R.onBeforeRender(L,R,q,ee),z=xe.get(R,V.length),z.init(q),V.push(z),Tt.multiplyMatrices(q.projectionMatrix,q.matrixWorldInverse),Me.setFromProjectionMatrix(Tt,$n,q.reversedDepth),je=this.localClippingEnabled,We=Ee.init(this.clippingPlanes,je),I=Xe.get(R,P.length),I.init(),P.push(I),k.enabled===!0&&k.isPresenting===!0){const fe=L.xr.getDepthSensingMesh();fe!==null&&fi(fe,q,-1/0,L.sortObjects)}fi(R,q,0,L.sortObjects),I.finish(),L.sortObjects===!0&&I.sort(et,ct),tt=k.enabled===!1||k.isPresenting===!1||k.hasDepthSensing()===!1,tt&&Be.addToRenderList(I,R),this.info.render.frame++,We===!0&&Ee.beginShadows();const J=z.state.shadowsArray;if(ke.render(J,R,q),We===!0&&Ee.endShadows(),this.info.autoReset===!0&&this.info.reset(),(te&&C.hasRenderPass())===!1){const fe=I.opaque,Ce=I.transmissive;if(z.setupLights(),q.isArrayCamera){const ze=q.cameras;if(Ce.length>0)for(let Ve=0,Ze=ze.length;Ve<Ze;Ve++){const it=ze[Ve];is(fe,Ce,R,it)}tt&&Be.render(R);for(let Ve=0,Ze=ze.length;Ve<Ze;Ve++){const it=ze[Ve];Ar(I,R,it,it.viewport)}}else Ce.length>0&&is(fe,Ce,R,q),tt&&Be.render(R),Ar(I,R,q)}ee!==null&&Y===0&&(G.updateMultisampleRenderTarget(ee),G.updateRenderTargetMipmap(ee)),te&&C.end(L),R.isScene===!0&&R.onAfterRender(L,R,q),Se.resetDefaultState(),K=-1,ne=null,V.pop(),V.length>0?(z=V[V.length-1],We===!0&&Ee.setGlobalState(L.clippingPlanes,z.state.camera)):z=null,P.pop(),P.length>0?I=P[P.length-1]:I=null};function fi(R,q,re,te){if(R.visible===!1)return;if(R.layers.test(q.layers)){if(R.isGroup)re=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(q);else if(R.isLight)z.pushLight(R),R.castShadow&&z.pushShadow(R);else if(R.isSprite){if(!R.frustumCulled||Me.intersectsSprite(R)){te&&mt.setFromMatrixPosition(R.matrixWorld).applyMatrix4(Tt);const fe=Oe.update(R),Ce=R.material;Ce.visible&&I.push(R,fe,Ce,re,mt.z,null)}}else if((R.isMesh||R.isLine||R.isPoints)&&(!R.frustumCulled||Me.intersectsObject(R))){const fe=Oe.update(R),Ce=R.material;if(te&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),mt.copy(R.boundingSphere.center)):(fe.boundingSphere===null&&fe.computeBoundingSphere(),mt.copy(fe.boundingSphere.center)),mt.applyMatrix4(R.matrixWorld).applyMatrix4(Tt)),Array.isArray(Ce)){const ze=fe.groups;for(let Ve=0,Ze=ze.length;Ve<Ze;Ve++){const it=ze[Ve],He=Ce[it.materialIndex];He&&He.visible&&I.push(R,fe,He,re,mt.z,it)}}else Ce.visible&&I.push(R,fe,Ce,re,mt.z,null)}}const Ae=R.children;for(let fe=0,Ce=Ae.length;fe<Ce;fe++)fi(Ae[fe],q,re,te)}function Ar(R,q,re,te){const{opaque:J,transmissive:Ae,transparent:fe}=R;z.setupLightsView(re),We===!0&&Ee.setGlobalState(L.clippingPlanes,re),te&&Ue.viewport(Z.copy(te)),J.length>0&&Ji(J,q,re),Ae.length>0&&Ji(Ae,q,re),fe.length>0&&Ji(fe,q,re),Ue.buffers.depth.setTest(!0),Ue.buffers.depth.setMask(!0),Ue.buffers.color.setMask(!0),Ue.setPolygonOffset(!1)}function is(R,q,re,te){if((re.isScene===!0?re.overrideMaterial:null)!==null)return;if(z.state.transmissionRenderTarget[te.id]===void 0){const He=ft.has("EXT_color_buffer_half_float")||ft.has("EXT_color_buffer_float");z.state.transmissionRenderTarget[te.id]=new jn(1,1,{generateMipmaps:!0,type:He?hi:vn,minFilter:$i,samples:Math.max(4,gt.samples),stencilBuffer:o,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:St.workingColorSpace})}const Ae=z.state.transmissionRenderTarget[te.id],fe=te.viewport||Z;Ae.setSize(fe.z*L.transmissionResolutionScale,fe.w*L.transmissionResolutionScale);const Ce=L.getRenderTarget(),ze=L.getActiveCubeFace(),Ve=L.getActiveMipmapLevel();L.setRenderTarget(Ae),L.getClearColor(ve),De=L.getClearAlpha(),De<1&&L.setClearColor(16777215,.5),L.clear(),tt&&Be.render(re);const Ze=L.toneMapping;L.toneMapping=Xn;const it=te.viewport;if(te.viewport!==void 0&&(te.viewport=void 0),z.setupLightsView(te),We===!0&&Ee.setGlobalState(L.clippingPlanes,te),Ji(R,re,te),G.updateMultisampleRenderTarget(Ae),G.updateRenderTargetMipmap(Ae),ft.has("WEBGL_multisampled_render_to_texture")===!1){let He=!1;for(let wt=0,Ut=q.length;wt<Ut;wt++){const Nt=q[wt],{object:Et,geometry:M,material:be,group:an}=Nt;if(be.side===ai&&Et.layers.test(te.layers)){const ut=be.side;be.side=mn,be.needsUpdate=!0,Cr(Et,re,te,M,be,an),be.side=ut,be.needsUpdate=!0,He=!0}}He===!0&&(G.updateMultisampleRenderTarget(Ae),G.updateRenderTargetMipmap(Ae))}L.setRenderTarget(Ce,ze,Ve),L.setClearColor(ve,De),it!==void 0&&(te.viewport=it),L.toneMapping=Ze}function Ji(R,q,re){const te=q.isScene===!0?q.overrideMaterial:null;for(let J=0,Ae=R.length;J<Ae;J++){const fe=R[J],{object:Ce,geometry:ze,group:Ve}=fe;let Ze=fe.material;Ze.allowOverride===!0&&te!==null&&(Ze=te),Ce.layers.test(re.layers)&&Cr(Ce,q,re,ze,Ze,Ve)}}function Cr(R,q,re,te,J,Ae){R.onBeforeRender(L,q,re,te,J,Ae),R.modelViewMatrix.multiplyMatrices(re.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),J.onBeforeRender(L,q,re,te,R,Ae),J.transparent===!0&&J.side===ai&&J.forceSinglePass===!1?(J.side=mn,J.needsUpdate=!0,L.renderBufferDirect(re,q,te,J,R,Ae),J.side=Ci,J.needsUpdate=!0,L.renderBufferDirect(re,q,te,J,R,Ae),J.side=ai):L.renderBufferDirect(re,q,te,J,R,Ae),R.onAfterRender(L,q,re,te,J,Ae)}function Qi(R,q,re){q.isScene!==!0&&(q=Mt);const te=b.get(R),J=z.state.lights,Ae=z.state.shadowsArray,fe=J.state.version,Ce=we.getParameters(R,J.state,Ae,q,re),ze=we.getProgramCacheKey(Ce);let Ve=te.programs;te.environment=R.isMeshStandardMaterial||R.isMeshLambertMaterial||R.isMeshPhongMaterial?q.environment:null,te.fog=q.fog;const Ze=R.isMeshStandardMaterial||R.isMeshLambertMaterial&&!R.envMap||R.isMeshPhongMaterial&&!R.envMap;te.envMap=ae.get(R.envMap||te.environment,Ze),te.envMapRotation=te.environment!==null&&R.envMap===null?q.environmentRotation:R.envMapRotation,Ve===void 0&&(R.addEventListener("dispose",ot),Ve=new Map,te.programs=Ve);let it=Ve.get(ze);if(it!==void 0){if(te.currentProgram===it&&te.lightsStateVersion===fe)return ss(R,Ce),it}else Ce.uniforms=we.getUniforms(R),R.onBeforeCompile(Ce,L),it=we.acquireProgram(Ce,ze),Ve.set(ze,it),te.uniforms=Ce.uniforms;const He=te.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(He.clippingPlanes=Ee.uniform),ss(R,Ce),te.needsLights=Sa(R),te.lightsStateVersion=fe,te.needsLights&&(He.ambientLightColor.value=J.state.ambient,He.lightProbe.value=J.state.probe,He.directionalLights.value=J.state.directional,He.directionalLightShadows.value=J.state.directionalShadow,He.spotLights.value=J.state.spot,He.spotLightShadows.value=J.state.spotShadow,He.rectAreaLights.value=J.state.rectArea,He.ltc_1.value=J.state.rectAreaLTC1,He.ltc_2.value=J.state.rectAreaLTC2,He.pointLights.value=J.state.point,He.pointLightShadows.value=J.state.pointShadow,He.hemisphereLights.value=J.state.hemi,He.directionalShadowMatrix.value=J.state.directionalShadowMatrix,He.spotLightMatrix.value=J.state.spotLightMatrix,He.spotLightMap.value=J.state.spotLightMap,He.pointShadowMatrix.value=J.state.pointShadowMatrix),te.currentProgram=it,te.uniformsList=null,it}function rs(R){if(R.uniformsList===null){const q=R.currentProgram.getUniforms();R.uniformsList=na.seqWithValue(q.seq,R.uniforms)}return R.uniformsList}function ss(R,q){const re=b.get(R);re.outputColorSpace=q.outputColorSpace,re.batching=q.batching,re.batchingColor=q.batchingColor,re.instancing=q.instancing,re.instancingColor=q.instancingColor,re.instancingMorph=q.instancingMorph,re.skinning=q.skinning,re.morphTargets=q.morphTargets,re.morphNormals=q.morphNormals,re.morphColors=q.morphColors,re.morphTargetsCount=q.morphTargetsCount,re.numClippingPlanes=q.numClippingPlanes,re.numIntersection=q.numClipIntersection,re.vertexAlphas=q.vertexAlphas,re.vertexTangents=q.vertexTangents,re.toneMapping=q.toneMapping}function ya(R,q,re,te,J){q.isScene!==!0&&(q=Mt),G.resetTextureUnits();const Ae=q.fog,fe=te.isMeshStandardMaterial||te.isMeshLambertMaterial||te.isMeshPhongMaterial?q.environment:null,Ce=ee===null?L.outputColorSpace:ee.isXRRenderTarget===!0?ee.texture.colorSpace:Er,ze=te.isMeshStandardMaterial||te.isMeshLambertMaterial&&!te.envMap||te.isMeshPhongMaterial&&!te.envMap,Ve=ae.get(te.envMap||fe,ze),Ze=te.vertexColors===!0&&!!re.attributes.color&&re.attributes.color.itemSize===4,it=!!re.attributes.tangent&&(!!te.normalMap||te.anisotropy>0),He=!!re.morphAttributes.position,wt=!!re.morphAttributes.normal,Ut=!!re.morphAttributes.color;let Nt=Xn;te.toneMapped&&(ee===null||ee.isXRRenderTarget===!0)&&(Nt=L.toneMapping);const Et=re.morphAttributes.position||re.morphAttributes.normal||re.morphAttributes.color,M=Et!==void 0?Et.length:0,be=b.get(te),an=z.state.lights;if(We===!0&&(je===!0||R!==ne)){const zt=R===ne&&te.id===K;Ee.setState(te,R,zt)}let ut=!1;te.version===be.__version?(be.needsLights&&be.lightsStateVersion!==an.state.version||be.outputColorSpace!==Ce||J.isBatchedMesh&&be.batching===!1||!J.isBatchedMesh&&be.batching===!0||J.isBatchedMesh&&be.batchingColor===!0&&J.colorTexture===null||J.isBatchedMesh&&be.batchingColor===!1&&J.colorTexture!==null||J.isInstancedMesh&&be.instancing===!1||!J.isInstancedMesh&&be.instancing===!0||J.isSkinnedMesh&&be.skinning===!1||!J.isSkinnedMesh&&be.skinning===!0||J.isInstancedMesh&&be.instancingColor===!0&&J.instanceColor===null||J.isInstancedMesh&&be.instancingColor===!1&&J.instanceColor!==null||J.isInstancedMesh&&be.instancingMorph===!0&&J.morphTexture===null||J.isInstancedMesh&&be.instancingMorph===!1&&J.morphTexture!==null||be.envMap!==Ve||te.fog===!0&&be.fog!==Ae||be.numClippingPlanes!==void 0&&(be.numClippingPlanes!==Ee.numPlanes||be.numIntersection!==Ee.numIntersection)||be.vertexAlphas!==Ze||be.vertexTangents!==it||be.morphTargets!==He||be.morphNormals!==wt||be.morphColors!==Ut||be.toneMapping!==Nt||be.morphTargetsCount!==M)&&(ut=!0):(ut=!0,be.__version=te.version);let Zt=be.currentProgram;ut===!0&&(Zt=Qi(te,q,J));let En=!1,Zn=!1,mi=!1;const At=Zt.getUniforms(),Wt=be.uniforms;if(Ue.useProgram(Zt.program)&&(En=!0,Zn=!0,mi=!0),te.id!==K&&(K=te.id,Zn=!0),En||ne!==R){Ue.buffers.depth.getReversed()&&R.reversedDepth!==!0&&(R._reversedDepth=!0,R.updateProjectionMatrix()),At.setValue(H,"projectionMatrix",R.projectionMatrix),At.setValue(H,"viewMatrix",R.matrixWorldInverse);const Nn=At.map.cameraPosition;Nn!==void 0&&Nn.setValue(H,dt.setFromMatrixPosition(R.matrixWorld)),gt.logarithmicDepthBuffer&&At.setValue(H,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(te.isMeshPhongMaterial||te.isMeshToonMaterial||te.isMeshLambertMaterial||te.isMeshBasicMaterial||te.isMeshStandardMaterial||te.isShaderMaterial)&&At.setValue(H,"isOrthographic",R.isOrthographicCamera===!0),ne!==R&&(ne=R,Zn=!0,mi=!0)}if(be.needsLights&&(an.state.directionalShadowMap.length>0&&At.setValue(H,"directionalShadowMap",an.state.directionalShadowMap,G),an.state.spotShadowMap.length>0&&At.setValue(H,"spotShadowMap",an.state.spotShadowMap,G),an.state.pointShadowMap.length>0&&At.setValue(H,"pointShadowMap",an.state.pointShadowMap,G)),J.isSkinnedMesh){At.setOptional(H,J,"bindMatrix"),At.setOptional(H,J,"bindMatrixInverse");const zt=J.skeleton;zt&&(zt.boneTexture===null&&zt.computeBoneTexture(),At.setValue(H,"boneTexture",zt.boneTexture,G))}J.isBatchedMesh&&(At.setOptional(H,J,"batchingTexture"),At.setValue(H,"batchingTexture",J._matricesTexture,G),At.setOptional(H,J,"batchingIdTexture"),At.setValue(H,"batchingIdTexture",J._indirectTexture,G),At.setOptional(H,J,"batchingColorTexture"),J._colorsTexture!==null&&At.setValue(H,"batchingColorTexture",J._colorsTexture,G));const Un=re.morphAttributes;if((Un.position!==void 0||Un.normal!==void 0||Un.color!==void 0)&&Fe.update(J,re,Zt),(Zn||be.receiveShadow!==J.receiveShadow)&&(be.receiveShadow=J.receiveShadow,At.setValue(H,"receiveShadow",J.receiveShadow)),(te.isMeshStandardMaterial||te.isMeshLambertMaterial||te.isMeshPhongMaterial)&&te.envMap===null&&q.environment!==null&&(Wt.envMapIntensity.value=q.environmentIntensity),Wt.dfgLUT!==void 0&&(Wt.dfgLUT.value=bE()),Zn&&(At.setValue(H,"toneMappingExposure",L.toneMappingExposure),be.needsLights&&bt(Wt,mi),Ae&&te.fog===!0&&Ge.refreshFogUniforms(Wt,Ae),Ge.refreshMaterialUniforms(Wt,te,Ke,Le,z.state.transmissionRenderTarget[R.id]),na.upload(H,rs(be),Wt,G)),te.isShaderMaterial&&te.uniformsNeedUpdate===!0&&(na.upload(H,rs(be),Wt,G),te.uniformsNeedUpdate=!1),te.isSpriteMaterial&&At.setValue(H,"center",J.center),At.setValue(H,"modelViewMatrix",J.modelViewMatrix),At.setValue(H,"normalMatrix",J.normalMatrix),At.setValue(H,"modelMatrix",J.matrixWorld),te.isShaderMaterial||te.isRawShaderMaterial){const zt=te.uniformsGroups;for(let Nn=0,Ft=zt.length;Nn<Ft;Nn++){const Jn=zt[Nn];Pe.update(Jn,Zt),Pe.bind(Jn,Zt)}}return Zt}function bt(R,q){R.ambientLightColor.needsUpdate=q,R.lightProbe.needsUpdate=q,R.directionalLights.needsUpdate=q,R.directionalLightShadows.needsUpdate=q,R.pointLights.needsUpdate=q,R.pointLightShadows.needsUpdate=q,R.spotLights.needsUpdate=q,R.spotLightShadows.needsUpdate=q,R.rectAreaLights.needsUpdate=q,R.hemisphereLights.needsUpdate=q}function Sa(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return B},this.getActiveMipmapLevel=function(){return Y},this.getRenderTarget=function(){return ee},this.setRenderTargetTextures=function(R,q,re){const te=b.get(R);te.__autoAllocateDepthBuffer=R.resolveDepthBuffer===!1,te.__autoAllocateDepthBuffer===!1&&(te.__useRenderToTexture=!1),b.get(R.texture).__webglTexture=q,b.get(R.depthTexture).__webglTexture=te.__autoAllocateDepthBuffer?void 0:re,te.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(R,q){const re=b.get(R);re.__webglFramebuffer=q,re.__useDefaultFramebuffer=q===void 0};const as=H.createFramebuffer();this.setRenderTarget=function(R,q=0,re=0){ee=R,B=q,Y=re;let te=null,J=!1,Ae=!1;if(R){const Ce=b.get(R);if(Ce.__useDefaultFramebuffer!==void 0){Ue.bindFramebuffer(H.FRAMEBUFFER,Ce.__webglFramebuffer),Z.copy(R.viewport),ie.copy(R.scissor),pe=R.scissorTest,Ue.viewport(Z),Ue.scissor(ie),Ue.setScissorTest(pe),K=-1;return}else if(Ce.__webglFramebuffer===void 0)G.setupRenderTarget(R);else if(Ce.__hasExternalTextures)G.rebindTextures(R,b.get(R.texture).__webglTexture,b.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){const Ze=R.depthTexture;if(Ce.__boundDepthTexture!==Ze){if(Ze!==null&&b.has(Ze)&&(R.width!==Ze.image.width||R.height!==Ze.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");G.setupDepthRenderbuffer(R)}}const ze=R.texture;(ze.isData3DTexture||ze.isDataArrayTexture||ze.isCompressedArrayTexture)&&(Ae=!0);const Ve=b.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(Ve[q])?te=Ve[q][re]:te=Ve[q],J=!0):R.samples>0&&G.useMultisampledRTT(R)===!1?te=b.get(R).__webglMultisampledFramebuffer:Array.isArray(Ve)?te=Ve[re]:te=Ve,Z.copy(R.viewport),ie.copy(R.scissor),pe=R.scissorTest}else Z.copy(ce).multiplyScalar(Ke).floor(),ie.copy(ye).multiplyScalar(Ke).floor(),pe=se;if(re!==0&&(te=as),Ue.bindFramebuffer(H.FRAMEBUFFER,te)&&Ue.drawBuffers(R,te),Ue.viewport(Z),Ue.scissor(ie),Ue.setScissorTest(pe),J){const Ce=b.get(R.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_CUBE_MAP_POSITIVE_X+q,Ce.__webglTexture,re)}else if(Ae){const Ce=q;for(let ze=0;ze<R.textures.length;ze++){const Ve=b.get(R.textures[ze]);H.framebufferTextureLayer(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0+ze,Ve.__webglTexture,re,Ce)}}else if(R!==null&&re!==0){const Ce=b.get(R.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,Ce.__webglTexture,re)}K=-1},this.readRenderTargetPixels=function(R,q,re,te,J,Ae,fe,Ce=0){if(!(R&&R.isWebGLRenderTarget)){yt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ze=b.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&fe!==void 0&&(ze=ze[fe]),ze){Ue.bindFramebuffer(H.FRAMEBUFFER,ze);try{const Ve=R.textures[Ce],Ze=Ve.format,it=Ve.type;if(R.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+Ce),!gt.textureFormatReadable(Ze)){yt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!gt.textureTypeReadable(it)){yt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}q>=0&&q<=R.width-te&&re>=0&&re<=R.height-J&&H.readPixels(q,re,te,J,Te.convert(Ze),Te.convert(it),Ae)}finally{const Ve=ee!==null?b.get(ee).__webglFramebuffer:null;Ue.bindFramebuffer(H.FRAMEBUFFER,Ve)}}},this.readRenderTargetPixelsAsync=async function(R,q,re,te,J,Ae,fe,Ce=0){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ze=b.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&fe!==void 0&&(ze=ze[fe]),ze)if(q>=0&&q<=R.width-te&&re>=0&&re<=R.height-J){Ue.bindFramebuffer(H.FRAMEBUFFER,ze);const Ve=R.textures[Ce],Ze=Ve.format,it=Ve.type;if(R.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+Ce),!gt.textureFormatReadable(Ze))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!gt.textureTypeReadable(it))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const He=H.createBuffer();H.bindBuffer(H.PIXEL_PACK_BUFFER,He),H.bufferData(H.PIXEL_PACK_BUFFER,Ae.byteLength,H.STREAM_READ),H.readPixels(q,re,te,J,Te.convert(Ze),Te.convert(it),0);const wt=ee!==null?b.get(ee).__webglFramebuffer:null;Ue.bindFramebuffer(H.FRAMEBUFFER,wt);const Ut=H.fenceSync(H.SYNC_GPU_COMMANDS_COMPLETE,0);return H.flush(),await kg(H,Ut,4),H.bindBuffer(H.PIXEL_PACK_BUFFER,He),H.getBufferSubData(H.PIXEL_PACK_BUFFER,0,Ae),H.deleteBuffer(He),H.deleteSync(Ut),Ae}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(R,q=null,re=0){const te=Math.pow(2,-re),J=Math.floor(R.image.width*te),Ae=Math.floor(R.image.height*te),fe=q!==null?q.x:0,Ce=q!==null?q.y:0;G.setTexture2D(R,0),H.copyTexSubImage2D(H.TEXTURE_2D,re,0,0,fe,Ce,J,Ae),Ue.unbindTexture()};const pi=H.createFramebuffer(),Rr=H.createFramebuffer();this.copyTextureToTexture=function(R,q,re=null,te=null,J=0,Ae=0){let fe,Ce,ze,Ve,Ze,it,He,wt,Ut;const Nt=R.isCompressedTexture?R.mipmaps[Ae]:R.image;if(re!==null)fe=re.max.x-re.min.x,Ce=re.max.y-re.min.y,ze=re.isBox3?re.max.z-re.min.z:1,Ve=re.min.x,Ze=re.min.y,it=re.isBox3?re.min.z:0;else{const Wt=Math.pow(2,-J);fe=Math.floor(Nt.width*Wt),Ce=Math.floor(Nt.height*Wt),R.isDataArrayTexture?ze=Nt.depth:R.isData3DTexture?ze=Math.floor(Nt.depth*Wt):ze=1,Ve=0,Ze=0,it=0}te!==null?(He=te.x,wt=te.y,Ut=te.z):(He=0,wt=0,Ut=0);const Et=Te.convert(q.format),M=Te.convert(q.type);let be;q.isData3DTexture?(G.setTexture3D(q,0),be=H.TEXTURE_3D):q.isDataArrayTexture||q.isCompressedArrayTexture?(G.setTexture2DArray(q,0),be=H.TEXTURE_2D_ARRAY):(G.setTexture2D(q,0),be=H.TEXTURE_2D),H.pixelStorei(H.UNPACK_FLIP_Y_WEBGL,q.flipY),H.pixelStorei(H.UNPACK_PREMULTIPLY_ALPHA_WEBGL,q.premultiplyAlpha),H.pixelStorei(H.UNPACK_ALIGNMENT,q.unpackAlignment);const an=H.getParameter(H.UNPACK_ROW_LENGTH),ut=H.getParameter(H.UNPACK_IMAGE_HEIGHT),Zt=H.getParameter(H.UNPACK_SKIP_PIXELS),En=H.getParameter(H.UNPACK_SKIP_ROWS),Zn=H.getParameter(H.UNPACK_SKIP_IMAGES);H.pixelStorei(H.UNPACK_ROW_LENGTH,Nt.width),H.pixelStorei(H.UNPACK_IMAGE_HEIGHT,Nt.height),H.pixelStorei(H.UNPACK_SKIP_PIXELS,Ve),H.pixelStorei(H.UNPACK_SKIP_ROWS,Ze),H.pixelStorei(H.UNPACK_SKIP_IMAGES,it);const mi=R.isDataArrayTexture||R.isData3DTexture,At=q.isDataArrayTexture||q.isData3DTexture;if(R.isDepthTexture){const Wt=b.get(R),Un=b.get(q),zt=b.get(Wt.__renderTarget),Nn=b.get(Un.__renderTarget);Ue.bindFramebuffer(H.READ_FRAMEBUFFER,zt.__webglFramebuffer),Ue.bindFramebuffer(H.DRAW_FRAMEBUFFER,Nn.__webglFramebuffer);for(let Ft=0;Ft<ze;Ft++)mi&&(H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,b.get(R).__webglTexture,J,it+Ft),H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,b.get(q).__webglTexture,Ae,Ut+Ft)),H.blitFramebuffer(Ve,Ze,fe,Ce,He,wt,fe,Ce,H.DEPTH_BUFFER_BIT,H.NEAREST);Ue.bindFramebuffer(H.READ_FRAMEBUFFER,null),Ue.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else if(J!==0||R.isRenderTargetTexture||b.has(R)){const Wt=b.get(R),Un=b.get(q);Ue.bindFramebuffer(H.READ_FRAMEBUFFER,pi),Ue.bindFramebuffer(H.DRAW_FRAMEBUFFER,Rr);for(let zt=0;zt<ze;zt++)mi?H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,Wt.__webglTexture,J,it+zt):H.framebufferTexture2D(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,Wt.__webglTexture,J),At?H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,Un.__webglTexture,Ae,Ut+zt):H.framebufferTexture2D(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,Un.__webglTexture,Ae),J!==0?H.blitFramebuffer(Ve,Ze,fe,Ce,He,wt,fe,Ce,H.COLOR_BUFFER_BIT,H.NEAREST):At?H.copyTexSubImage3D(be,Ae,He,wt,Ut+zt,Ve,Ze,fe,Ce):H.copyTexSubImage2D(be,Ae,He,wt,Ve,Ze,fe,Ce);Ue.bindFramebuffer(H.READ_FRAMEBUFFER,null),Ue.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else At?R.isDataTexture||R.isData3DTexture?H.texSubImage3D(be,Ae,He,wt,Ut,fe,Ce,ze,Et,M,Nt.data):q.isCompressedArrayTexture?H.compressedTexSubImage3D(be,Ae,He,wt,Ut,fe,Ce,ze,Et,Nt.data):H.texSubImage3D(be,Ae,He,wt,Ut,fe,Ce,ze,Et,M,Nt):R.isDataTexture?H.texSubImage2D(H.TEXTURE_2D,Ae,He,wt,fe,Ce,Et,M,Nt.data):R.isCompressedTexture?H.compressedTexSubImage2D(H.TEXTURE_2D,Ae,He,wt,Nt.width,Nt.height,Et,Nt.data):H.texSubImage2D(H.TEXTURE_2D,Ae,He,wt,fe,Ce,Et,M,Nt);H.pixelStorei(H.UNPACK_ROW_LENGTH,an),H.pixelStorei(H.UNPACK_IMAGE_HEIGHT,ut),H.pixelStorei(H.UNPACK_SKIP_PIXELS,Zt),H.pixelStorei(H.UNPACK_SKIP_ROWS,En),H.pixelStorei(H.UNPACK_SKIP_IMAGES,Zn),Ae===0&&q.generateMipmaps&&H.generateMipmap(be),Ue.unbindTexture()},this.initRenderTarget=function(R){b.get(R).__webglFramebuffer===void 0&&G.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?G.setTextureCube(R,0):R.isData3DTexture?G.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?G.setTexture2DArray(R,0):G.setTexture2D(R,0),Ue.unbindTexture()},this.resetState=function(){B=0,Y=0,ee=null,Ue.reset(),Se.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return $n}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=St._getDrawingBufferColorSpace(e),t.unpackColorSpace=St._getUnpackColorSpace()}}const TE=new X(0,0,-1),AE=(i,e,t)=>Math.max(e,Math.min(t,i)),kh=i=>Math.atan2(Math.sin(i),Math.cos(i));function va(i){const e=i[3],t=i[4],n=i[5],s=i[6];return Math.atan2(2*(t*n+e*s),1-2*(n*n+s*s))}function CE(i){const e=new In(i[4],i[5],i[6],i[3]).invert();return TE.clone().applyQuaternion(e)}function Vl(i,e){const t=i.heading===null||i.heading===void 0?i.wz:AE(.5*kh(i.heading-e),-.5,.5);return[i.vx,i.vy,t]}function xl(i,e,t,n,s,o=0,c=!1){const h=va(i),f=CE(i),d=Vl(n,h),p=new Float32Array(s.observation.frameDim);let g=0;for(let _=0;_<3;_++)p[g++]=e[3+_];p[g++]=f.x,p[g++]=f.y,p[g++]=f.z;for(const _ of d)p[g++]=_;if(s.observation.layout.includes("gait_phase_2")){const _=!c&&Math.hypot(d[0],d[1],d[2])>=.1,x=s.observation.gait,E=(o*s.physics.controlDt/x.period%1+1)%1;p[g++]=_?Math.sin(2*Math.PI*E):0,p[g++]=_?Math.cos(2*Math.PI*E):0}for(let _=0;_<21;_++)p[g++]=i[7+_]-s.defaultQ[_];for(let _=0;_<21;_++)p[g++]=e[6+_];for(let _=0;_<21;_++)p[g++]=t[_];if(g!==s.observation.frameDim)throw new Error(`Observation frame ${g} != ${s.observation.frameDim}`);return p}class RE{constructor(e){this.assets=e,this.data=new Float32Array(e.observation.inputDim)}reset(e,t,n,s,o=0,c=!1){const h=xl(e,t,n,s,this.assets,o,c);for(let f=0;f<this.assets.observation.history;f++)this.data.set(h,f*this.assets.observation.frameDim);return this.data}push(e,t,n,s,o=0,c=!1){const h=xl(e,t,n,s,this.assets,o,c),f=this.assets.observation.frameDim;return this.data.copyWithin(0,f),this.data.set(h,this.data.length-f),this.data}updateLatestCommand(e,t){const n=Vl(e,va(t));for(let s=0;s<this.assets.observation.history;s++)this.data.set(n,s*this.assets.observation.frameDim+6)}}function $u(i,e,t){const n=va(i),s=Math.cos(n),o=Math.sin(n),c=s*e[0]+o*e[1],h=-o*e[0]+s*e[1],f=Vl(t,n);return{time:0,vx:c,vy:h,wz:e[5],targetVx:f[0],targetVy:f[1],targetWz:f[2],height:i[2],upright:i[2]>.6*.38018480287871786/.78&&2*(i[4]**2+i[5]**2)<.3,velocityError:Math.hypot(c-f[0],h-f[1]),vxError:Math.abs(c-f[0]),vyError:Math.abs(h-f[1]),yawError:Math.abs(kh(e[5]-f[2]))}}const PE=60/(2*Math.PI),xo=.001,DE=(i,e)=>({value:i[e],time:i[`${e}Time`],jointIndex:i.index,joint:i.name});class LE{constructor(e){if(this.names=e.joints,this.effort=e.effort,this.velocityLimit=e.velocityLimit,this.sampleDt=e.physics.timestep,this.effort.length!==this.names.length||this.velocityLimit.length!==this.names.length)throw new Error("Actuator limit arrays must match the 21-joint order");this.reset()}reset(){this.time=0,this.samples=0,this.overSteps={torque:0,speed:0,demand:0},this.joints=this.names.map((e,t)=>({index:t,name:e,position:0,target:0,velocity:0,rpm:0,torque:0,demandTorque:0,power:0,effortLimit:this.effort[t],velocityLimit:this.velocityLimit[t],torqueUtilization:0,speedUtilization:0,demandUtilization:0,torqueOver:!1,speedOver:!1,demandOver:!1,peakTorque:0,peakTorqueTime:0,peakTorqueLimit:this.effort[t],peakDemandTorque:0,peakDemandTorqueTime:0,peakDemandTorqueLimit:this.effort[t],peakSpeed:0,peakSpeedTime:0,peakPower:0,peakPowerTime:0,overTorqueSteps:0,overSpeedSteps:0,overDemandSteps:0}))}record({time:e,qpos:t,qvel:n,appliedTorque:s,demandTorque:o,torqueLimit:c=null,target:h},f,d,p=!0){let g=!1,_=!1,x=!1;for(let E=0;E<this.joints.length;E++){const T=this.joints[E],S=n[d[E]],y=s[E],D=o[E],F=Math.abs(S),I=Math.abs(y),z=Math.abs(D);T.effortLimit=c?c[E]:this.effort[E],T.position=t[f[E]],T.target=h[E],T.velocity=S,T.rpm=S*PE,T.torque=y,T.demandTorque=D,T.power=y*S,T.torqueUtilization=I/T.effortLimit,T.speedUtilization=F/T.velocityLimit,T.demandUtilization=z/T.effortLimit,T.torqueOver=I>this.effort[E]+xo,T.speedOver=F>T.velocityLimit+xo,T.demandOver=z>T.effortLimit+xo,g||=T.torqueOver,_||=T.speedOver,x||=T.demandOver,I>T.peakTorque&&(T.peakTorque=I,T.peakTorqueTime=e,T.peakTorqueLimit=T.effortLimit),z>T.peakDemandTorque&&(T.peakDemandTorque=z,T.peakDemandTorqueTime=e,T.peakDemandTorqueLimit=T.effortLimit),F>T.peakSpeed&&(T.peakSpeed=F,T.peakSpeedTime=e),Math.abs(T.power)>T.peakPower&&(T.peakPower=Math.abs(T.power),T.peakPowerTime=e),p&&(T.torqueOver&&T.overTorqueSteps++,T.speedOver&&T.overSpeedSteps++,T.demandOver&&T.overDemandSteps++)}p&&(this.samples++,g&&this.overSteps.torque++,_&&this.overSteps.speed++,x&&this.overSteps.demand++),this.time=e}snapshot(){const e=this.joints.map(c=>({...c})),t=c=>{let h=e[0];for(const f of e)f[c]>h[c]&&(h=f);return h},n=(c,h=null)=>{let f=e[0];for(const p of e)p[c]>f[c]&&(f=p);const d=DE(f,c);return h&&(d.limit=c==="peakTorque"||c==="peakDemandTorque"?f[`${c}Limit`]:f[h],d.utilization=f[c]/d.limit),d},s=t("torqueUtilization"),o=t("speedUtilization");return{time:this.time,samples:this.samples,sampleRate:1/this.sampleDt,joints:e,summary:{overSteps:{...this.overSteps},overSeconds:Object.fromEntries(Object.entries(this.overSteps).map(([c,h])=>[c,h*this.sampleDt])),current:{torque:{joint:s.name,value:s.torque,utilization:s.torqueUtilization},speed:{joint:o.name,value:o.velocity,utilization:o.speedUtilization},torqueOver:e.some(c=>c.torqueOver),speedOver:e.some(c=>c.speedOver),demandOver:e.some(c=>c.demandOver)},peaks:{torque:n("peakTorque","effortLimit"),demandTorque:n("peakDemandTorque","effortLimit"),speed:n("peakSpeed","velocityLimit"),power:n("peakPower")}}}}}const Xu=(i,e,t)=>Math.max(e,Math.min(t,i));async function FE(i){const e=await fetch(i);if(!e.ok)throw new Error(`${i}: HTTP ${e.status}`);return new Uint8Array(await e.arrayBuffer())}class Hl{constructor(e,t,n,s,o,c){this.mujoco=e,this.model=t,this.data=n,this.vfs=s,this.assets=o,this.policy=c,this.history=new RE(o),this.previousAction=new Float32Array(o.joints.length),this.target=new Float32Array(o.joints.length),this.demandTorque=new Float64Array(o.joints.length),this.appliedTorque=new Float64Array(o.joints.length),this.torqueLimit=new Float64Array(o.joints.length),this.actuatorMonitor=new LE(o),this.startIndex=null,this.startLabel="",this.command={vx:.35,vy:0,wz:0,heading:null},this.time=0,this.steps=0,this.mode="walk",this.jointQpos=o.joints.map(h=>t.jnt(`${h}_joint`).qposadr),this.jointDof=o.joints.map(h=>t.jnt(`${h}_joint`).dofadr),this.actuators=o.joints.map(h=>t.actuator(h).id);for(let h=0;h<o.joints.length;h++)if(this.jointQpos[h]!==7+h||this.jointDof[h]!==6+h)throw new Error(`Joint order mismatch at ${o.joints[h]}: qpos ${this.jointQpos[h]}, dof ${this.jointDof[h]}`);if(t.nq!==7+o.joints.length||t.nv!==6+o.joints.length||t.nu!==o.joints.length)throw new Error(`Unexpected MuJoCo dimensions nq=${t.nq}, nv=${t.nv}, nu=${t.nu}`)}static async create(e,t,n,s=()=>{}){s(.08,"初始化 MuJoCo 3.16 WASM…");const o=await tg({locateFile:()=>ng}),c=new o.MjVFS,h=[...new Set([...e.visuals,...e.collisions].map(T=>T.mesh))];let f=0;const d=await Promise.all(h.map(async T=>{const S=await FE(n(T));return f++,s(.1+.55*f/h.length,`载入原生 STL ${f} / ${h.length}`),{path:T,bytes:S}}));for(const{path:T,bytes:S}of d)c.addBuffer(T,S);s(.7,"编译原生视觉与碰撞模型…");const p=await fetch(n(e.scene));if(!p.ok)throw new Error(`scene.xml: HTTP ${p.status}`);const g=await p.text();let _;try{_=o.MjModel.from_xml_string(g,c)}catch(T){throw c.delete(),T}const x=new o.MjData(_);s(.84,"验证关节、执行器和观测契约…");const E=new Hl(o,_,x,c,e,t);return E.reset("walking"),s(.94,"预热首次策略推理…"),E.policy.forward(E.history.data),s(1,"原生仿真已就绪"),E}randomStart(e,t=null){const n=this.assets.starts[e],s=t===null?Math.floor(Math.random()*n.length):t;if(!Number.isInteger(s)||s<0||s>=n.length)throw new Error(`Invalid ${e} start index ${t}; expected 0…${n.length-1}`);return{start:n[s],index:s}}reset(e="walking",t=null){const n=e==="standing"?{start:this.assets.starts.standing,index:null}:this.randomStart(e,t),{start:s}=n;if(!s)throw new Error(`Unknown reset kind ${e}`);return this.data.qpos.set(s.qpos),this.data.qvel.set(s.qvel),this.data.ctrl.fill(0),this.data.qacc_warmstart&&this.data.qacc_warmstart.fill(0),this.mujoco.mj_forward(this.model,this.data),this.previousAction.fill(0),this.target.set(this.assets.defaultQ),this.demandTorque.fill(0),this.appliedTorque.fill(0),this.torqueLimit.set(this.assets.effort),this.actuatorMonitor.reset(),this.time=0,this.steps=0,this.startIndex=n.index,this.startLabel=s.label,this.mode=e==="fallen"?"getup":"walk",this.mode==="getup"&&(this.command={vx:0,vy:0,wz:0,heading:null}),this.history.reset(this.data.qpos,this.data.qvel,this.previousAction,this.command,this.steps,this.mode==="getup"),this.recordActuatorState(!1),s.label}setCommand(e){this.command={vx:e.vx,vy:e.vy,wz:e.wz,heading:null};const t=xl(this.data.qpos,this.data.qvel,this.previousAction,this.command,this.assets,this.steps,this.mode==="getup");this.history.data.set(t,this.history.data.length-t.length)}actuatorControl(e){const t=this.data.qpos[this.jointQpos[e]],n=this.data.qvel[this.jointDof[e]],s=this.assets.kp[e],o=this.assets.kd[e],c=this.assets.effort[e],h=s*(this.target[e]-t)-o*n;this.demandTorque[e]=h;const f=this.assets.peakSpeed[e],d=this.assets.noLoadSpeed[e],p=Math.abs(n)<f?c:Xu(-c/Math.max(d-f,1e-6)*(Math.abs(n)-f)+c,0,c);this.torqueLimit[e]=p;let g=Xu(h,-p,p);return g-=this.assets.frictionStatic[e]*Math.tanh(n/this.assets.frictionVelocity)+this.assets.frictionDynamic[e]*n,t+(g+o*n)/s}policyStep(){const{action:e}=this.policy.infer(this.history.data,this.previousAction);this.previousAction.set(e);for(let t=0;t<this.target.length;t++)this.target[t]=this.assets.defaultQ[t]+this.assets.actionScale[t]*e[t];for(let t=0;t<this.assets.physics.decimation;t++){for(let n=0;n<this.actuators.length;n++)this.data.ctrl[this.actuators[n]]=this.actuatorControl(n);this.mujoco.mj_step(this.model,this.data),this.recordActuatorState(!0,this.time+(t+1)*this.assets.physics.timestep)}this.time+=this.assets.physics.controlDt,this.steps++,this.mode==="getup"&&$u(this.data.qpos,this.data.qvel,this.command).upright&&(this.mode="walk"),this.history.push(this.data.qpos,this.data.qvel,this.previousAction,this.command,this.steps,this.mode==="getup");for(let t=0;t<this.data.qpos.length;t++)if(!Number.isFinite(this.data.qpos[t]))throw new Error(`Non-finite qpos[${t}] after ${this.steps} policy steps`);return this.telemetry()}applyPush(){const e=this.assets.pushRoot;for(let t=0;t<6;t++)this.data.qvel[t]=(2*Math.random()-1)*e[t]}recordActuatorState(e,t=this.time){for(let n=0;n<this.appliedTorque.length;n++)this.appliedTorque[n]=this.data.qfrc_actuator[this.jointDof[n]];this.actuatorMonitor.record({time:t,qpos:this.data.qpos,qvel:this.data.qvel,appliedTorque:this.appliedTorque,demandTorque:this.demandTorque,torqueLimit:this.torqueLimit,target:this.target},this.jointQpos,this.jointDof,e)}actuatorTelemetry(){return this.actuatorMonitor.snapshot()}clearActuatorPeaks(e=!0){this.actuatorMonitor.reset(),e&&this.recordActuatorState(!1)}telemetry(){return{...$u(this.data.qpos,this.data.qvel,this.command),contacts:this.data.ncon,time:this.time}}}async function IE(i){const[e,t]=await Promise.all([fetch(`${i}robot/assets.json`),ha.load(`${i}policy/latest.json`)]);if(!e.ok)throw new Error(`assets.json: HTTP ${e.status}`);return{assets:await e.json(),policy:t}}const ju={type:"change"},Gl={type:"start"},Bh={type:"end"},qs=new pa,qu=new si,UE=Math.cos(70*Vg.DEG2RAD),Xt=new X,fn=2*Math.PI,Lt={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},yo=1e-6;class NE extends Dv{constructor(e,t=null){super(e,t),this.state=Lt.NONE,this.target=new X,this.cursor=new X,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:_r.ROTATE,MIDDLE:_r.DOLLY,RIGHT:_r.PAN},this.touches={ONE:mr.ROTATE,TWO:mr.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="auto",this._domElementKeyEvents=null,this._lastPosition=new X,this._lastQuaternion=new In,this._lastTargetPosition=new X,this._quat=new In().setFromUnitVectors(e.up,new X(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new xu,this._sphericalDelta=new xu,this._scale=1,this._panOffset=new X,this._rotateStart=new Qe,this._rotateEnd=new Qe,this._rotateDelta=new Qe,this._panStart=new Qe,this._panEnd=new Qe,this._panDelta=new Qe,this._dollyStart=new Qe,this._dollyEnd=new Qe,this._dollyDelta=new Qe,this._dollyDirection=new X,this._mouse=new Qe,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=kE.bind(this),this._onPointerDown=OE.bind(this),this._onPointerUp=BE.bind(this),this._onContextMenu=XE.bind(this),this._onMouseWheel=HE.bind(this),this._onKeyDown=GE.bind(this),this._onTouchStart=WE.bind(this),this._onTouchMove=$E.bind(this),this._onMouseDown=zE.bind(this),this._onMouseMove=VE.bind(this),this._interceptControlDown=jE.bind(this),this._interceptControlUp=qE.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor="auto"}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(ju),this.update(),this.state=Lt.NONE}pan(e,t){this._pan(e,t),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){const t=this.object.position;Xt.copy(t).sub(this.target),Xt.applyQuaternion(this._quat),this._spherical.setFromVector3(Xt),this.autoRotate&&this.state===Lt.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=fn:n>Math.PI&&(n-=fn),s<-Math.PI?s+=fn:s>Math.PI&&(s-=fn),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let o=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{const c=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),o=c!=this._spherical.radius}if(Xt.setFromSpherical(this._spherical),Xt.applyQuaternion(this._quatInverse),t.copy(this.target).add(Xt),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let c=null;if(this.object.isPerspectiveCamera){const h=Xt.length();c=this._clampDistance(h*this._scale);const f=h-c;this.object.position.addScaledVector(this._dollyDirection,f),this.object.updateMatrixWorld(),o=!!f}else if(this.object.isOrthographicCamera){const h=new X(this._mouse.x,this._mouse.y,0);h.unproject(this.object);const f=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),o=f!==this.object.zoom;const d=new X(this._mouse.x,this._mouse.y,0);d.unproject(this.object),this.object.position.sub(d).add(h),this.object.updateMatrixWorld(),c=Xt.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;c!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(c).add(this.object.position):(qs.origin.copy(this.object.position),qs.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(qs.direction))<UE?this.object.lookAt(this.target):(qu.setFromNormalAndCoplanarPoint(this.object.up,this.target),qs.intersectPlane(qu,this.target))))}else if(this.object.isOrthographicCamera){const c=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),c!==this.object.zoom&&(this.object.updateProjectionMatrix(),o=!0)}return this._scale=1,this._performCursorZoom=!1,o||this._lastPosition.distanceToSquared(this.object.position)>yo||8*(1-this._lastQuaternion.dot(this.object.quaternion))>yo||this._lastTargetPosition.distanceToSquared(this.target)>yo?(this.dispatchEvent(ju),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?fn/60*this.autoRotateSpeed*e:fn/60/60*this.autoRotateSpeed}_getZoomScale(e){const t=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){Xt.setFromMatrixColumn(t,0),Xt.multiplyScalar(-e),this._panOffset.add(Xt)}_panUp(e,t){this.screenSpacePanning===!0?Xt.setFromMatrixColumn(t,1):(Xt.setFromMatrixColumn(t,0),Xt.crossVectors(this.object.up,Xt)),Xt.multiplyScalar(e),this._panOffset.add(Xt)}_pan(e,t){const n=this.domElement;if(this.object.isPerspectiveCamera){const s=this.object.position;Xt.copy(s).sub(this.target);let o=Xt.length();o*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*o/n.clientHeight,this.object.matrix),this._panUp(2*t*o/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;const n=this.domElement.getBoundingClientRect(),s=e-n.left,o=t-n.top,c=n.width,h=n.height;this._mouse.x=s/c*2-1,this._mouse.y=-(o/h)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientX),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const t=this.domElement;this._rotateLeft(fn*this._rotateDelta.x/t.clientHeight),this._rotateUp(fn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(fn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-fn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(fn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-fn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0;break}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{const t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{const t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panStart.set(n,s)}}_handleTouchStartDolly(e){const t=this._getSecondPointerPosition(e),n=e.pageX-t.x,s=e.pageY-t.y,o=Math.sqrt(n*n+s*s);this._dollyStart.set(0,o)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{const n=this._getSecondPointerPosition(e),s=.5*(e.pageX+n.x),o=.5*(e.pageY+n.y);this._rotateEnd.set(s,o)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const t=this.domElement;this._rotateLeft(fn*this._rotateDelta.x/t.clientHeight),this._rotateUp(fn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{const t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){const t=this._getSecondPointerPosition(e),n=e.pageX-t.x,s=e.pageY-t.y,o=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,o),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);const c=(e.pageX+t.x)*.5,h=(e.pageY+t.y)*.5;this._updateZoomParameters(c,h)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new Qe,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){const t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){const t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}}function OE(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function kE(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function BE(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Bh),this.state=Lt.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:const e=this._pointers[0],t=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:t.x,pageY:t.y});break}}function zE(i){let e;switch(i.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case _r.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=Lt.DOLLY;break;case _r.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=Lt.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=Lt.ROTATE}break;case _r.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=Lt.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=Lt.PAN}break;default:this.state=Lt.NONE}this.state!==Lt.NONE&&this.dispatchEvent(Gl)}function VE(i){switch(this.state){case Lt.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case Lt.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case Lt.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function HE(i){this.enabled===!1||this.enableZoom===!1||this.state!==Lt.NONE||(i.preventDefault(),this.dispatchEvent(Gl),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(Bh))}function GE(i){this.enabled!==!1&&this._handleKeyDown(i)}function WE(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case mr.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(i),this.state=Lt.TOUCH_ROTATE;break;case mr.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(i),this.state=Lt.TOUCH_PAN;break;default:this.state=Lt.NONE}break;case 2:switch(this.touches.TWO){case mr.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=Lt.TOUCH_DOLLY_PAN;break;case mr.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=Lt.TOUCH_DOLLY_ROTATE;break;default:this.state=Lt.NONE}break;default:this.state=Lt.NONE}this.state!==Lt.NONE&&this.dispatchEvent(Gl)}function $E(i){switch(this._trackPointer(i),this.state){case Lt.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case Lt.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case Lt.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case Lt.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=Lt.NONE}}function XE(i){this.enabled!==!1&&i.preventDefault()}function jE(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function qE(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}class YE extends Bl{constructor(e){super(e)}load(e,t,n,s){const o=this,c=new Mv(this.manager);c.setPath(this.path),c.setResponseType("arraybuffer"),c.setRequestHeader(this.requestHeader),c.setWithCredentials(this.withCredentials),c.load(e,function(h){try{t(o.parse(h))}catch(f){s?s(f):console.error(f),o.manager.itemError(e)}},n,s)}parse(e){function t(d){const p=new DataView(d),g=32/8*3+32/8*3*3+16/8,_=p.getUint32(80,!0);if(80+32/8+_*g===p.byteLength)return!0;const E=[115,111,108,105,100];for(let T=0;T<5;T++)if(n(E,p,T))return!1;return!0}function n(d,p,g){for(let _=0,x=d.length;_<x;_++)if(d[_]!==p.getUint8(g+_))return!1;return!0}function s(d){const p=new DataView(d),g=p.getUint32(80,!0);let _,x,E,T=!1,S,y,D,F,I;for(let B=0;B<70;B++)p.getUint32(B,!1)==1129270351&&p.getUint8(B+4)==82&&p.getUint8(B+5)==61&&(T=!0,S=new Float32Array(g*3*3),y=p.getUint8(B+6)/255,D=p.getUint8(B+7)/255,F=p.getUint8(B+8)/255,I=p.getUint8(B+9)/255);const z=84,P=50,V=new hn,C=new Float32Array(g*3*3),L=new Float32Array(g*3*3),O=new lt;for(let B=0;B<g;B++){const Y=z+B*P,ee=p.getFloat32(Y,!0),K=p.getFloat32(Y+4,!0),ne=p.getFloat32(Y+8,!0);if(T){const Z=p.getUint16(Y+48,!0);(Z&32768)===0?(_=(Z&31)/31,x=(Z>>5&31)/31,E=(Z>>10&31)/31):(_=y,x=D,E=F)}for(let Z=1;Z<=3;Z++){const ie=Y+Z*12,pe=B*3*3+(Z-1)*3;C[pe]=p.getFloat32(ie,!0),C[pe+1]=p.getFloat32(ie+4,!0),C[pe+2]=p.getFloat32(ie+8,!0),L[pe]=ee,L[pe+1]=K,L[pe+2]=ne,T&&(O.setRGB(_,x,E,cn),S[pe]=O.r,S[pe+1]=O.g,S[pe+2]=O.b)}}return V.setAttribute("position",new xn(C,3)),V.setAttribute("normal",new xn(L,3)),T&&(V.setAttribute("color",new xn(S,3)),V.hasColors=!0,V.alpha=I),V}function o(d){const p=new hn,g=/solid([\s\S]*?)endsolid/g,_=/facet([\s\S]*?)endfacet/g,x=/solid\s(.+)/;let E=0;const T=/[\s]+([+-]?(?:\d*)(?:\.\d*)?(?:[eE][+-]?\d+)?)/.source,S=new RegExp("vertex"+T+T+T,"g"),y=new RegExp("normal"+T+T+T,"g"),D=[],F=[],I=[],z=new X;let P,V=0,C=0,L=0;for(;(P=g.exec(d))!==null;){C=L;const O=P[0],B=(P=x.exec(O))!==null?P[1]:"";for(I.push(B);(P=_.exec(O))!==null;){let K=0,ne=0;const Z=P[0];for(;(P=y.exec(Z))!==null;)z.x=parseFloat(P[1]),z.y=parseFloat(P[2]),z.z=parseFloat(P[3]),ne++;for(;(P=S.exec(Z))!==null;)D.push(parseFloat(P[1]),parseFloat(P[2]),parseFloat(P[3])),F.push(z.x,z.y,z.z),K++,L++;ne!==1&&console.error("THREE.STLLoader: Something isn't right with the normal of face number "+E),K!==3&&console.error("THREE.STLLoader: Something isn't right with the vertices of face number "+E),E++}const Y=C,ee=L-C;p.userData.groupNames=I,p.addGroup(Y,ee,V),V++}return p.setAttribute("position",new qt(D,3)),p.setAttribute("normal",new qt(F,3)),p}function c(d){return typeof d!="string"?new TextDecoder().decode(d):d}function h(d){if(typeof d=="string"){const p=new Uint8Array(d.length);for(let g=0;g<d.length;g++)p[g]=d.charCodeAt(g)&255;return p.buffer||p}else return d}const f=h(e);return t(f)?s(f):o(c(e))}}class Wl{constructor(e,t,n,s){this.container=e,this.assets=t,this.model=n,this.geometries=s,this.nodes=[],this.follow=!0,this.scene=new tv,this.scene.background=new lt("#111a21"),this.scene.fog=new Il("#111a21",7,24),this.camera=new wn(43,1,.015,100),this.camera.up.set(0,0,1),this.camera.position.set(1.25,-1.75,1.05),this.renderer=new wE({antialias:!0,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.75)),this.renderer.outputColorSpace=cn,this.renderer.toneMapping=Ml,this.renderer.toneMappingExposure=.88,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=ih,e.replaceChildren(this.renderer.domElement),this.controls=new NE(this.camera,this.renderer.domElement),this.controls.target.set(0,0,.25),this.controls.enableDamping=!0,this.controls.dampingFactor=.08,this.controls.minDistance=.45,this.controls.maxDistance=8,this.controls.maxPolarAngle=Math.PI*.495,this.controls.update(),this.scene.add(new bv(14215150,2502969,1.15));const o=new _u(15922674,2.05);o.position.set(2.4,-3.2,5.2),o.castShadow=!0,o.shadow.mapSize.set(2048,2048),o.shadow.camera.left=-2.5,o.shadow.camera.right=2.5,o.shadow.camera.top=2.5,o.shadow.camera.bottom=-2.5,o.shadow.camera.near=.2,o.shadow.camera.far=14,o.shadow.bias=-25e-5,o.shadow.normalBias=.012,this.scene.add(o);const c=new _u(7911856,.7);c.position.set(-3,2,2.5),this.scene.add(c);const h=new Tn(new ts(200,200),new cu({color:1121058,roughness:.96,metalness:.02}));h.receiveShadow=!0,this.scene.add(h);const f=new Pv(30,60,2767683,1845810);f.rotation.x=Math.PI/2,f.position.z=6e-4,f.material.transparent=!0,f.material.opacity=.68,this.scene.add(f),this.buildRobotNodes(),this.commandArrow=new Dh(new X(1,0,0),new X,.6,6938818,.12,.065),this.scene.add(this.commandArrow),this.resizeObserver=new ResizeObserver(()=>this.resize()),this.resizeObserver.observe(e),this.resize()}static async create(e,t,n,s,o=()=>{}){const c=[...new Set(t.visuals.map(p=>p.mesh))],h=new YE,f=new Map;let d=0;return await Promise.all(c.map(async p=>{const g=await fetch(s(p));if(!g.ok)throw new Error(`${p}: HTTP ${g.status}`);const _=h.parse(await g.arrayBuffer());_.computeBoundingSphere(),f.set(p,_),d++,o(d/c.length,`构建原生外观 ${d} / ${c.length}`)})),new Wl(e,t,n,f)}buildRobotNodes(){const e=new ma({color:6543824,wireframe:!0,transparent:!0,opacity:.34,depthWrite:!1}),t=(n,s)=>{const o=n.rgba,c=s?e:new cu({color:new lt().setRGB(o[0],o[1],o[2],cn),roughness:.54,metalness:.12}),h=new Tn(this.geometries.get(n.mesh),c);h.name=n.name,h.castShadow=!s,h.receiveShadow=!s,h.visible=!s;const f={mesh:h,bodyId:this.model.body(n.body).id,localPosition:new X(...n.position),localQuaternion:new In(n.quaternion[1],n.quaternion[2],n.quaternion[3],n.quaternion[0]),collision:s};this.nodes.push(f),this.scene.add(h)};this.assets.visuals.forEach(n=>t(n,!1)),this.assets.collisions.forEach(n=>t(n,!0))}sync(e,t){const n=new X,s=new In;for(const c of this.nodes){const h=c.bodyId*3,f=c.bodyId*4;n.set(e.xpos[h],e.xpos[h+1],e.xpos[h+2]),s.set(e.xquat[f+1],e.xquat[f+2],e.xquat[f+3],e.xquat[f]),c.mesh.position.copy(c.localPosition).applyQuaternion(s).add(n),c.mesh.quaternion.copy(s).multiply(c.localQuaternion)}if(this.follow){const h=new X(e.qpos[0],e.qpos[1],e.qpos[2]+.08).sub(this.controls.target).multiplyScalar(.14);this.controls.target.add(h),this.camera.position.add(h)}const o=Math.hypot(t.vx,t.vy);if(this.commandArrow.visible=o>.025,this.commandArrow.visible){this.commandArrow.position.set(e.qpos[0],e.qpos[1],.025);const c=va(e.qpos),h=Math.cos(c),f=Math.sin(c);this.commandArrow.setDirection(new X(h*t.vx-f*t.vy,f*t.vx+h*t.vy,0).normalize()),this.commandArrow.setLength(.25+o*.85,.11,.055)}this.controls.update()}showCollisions(e){for(const t of this.nodes)t.collision&&(t.mesh.visible=e)}home(e){const t=new X(e.qpos[0],e.qpos[1],e.qpos[2]+.05);this.controls.target.copy(t),this.camera.position.copy(t).add(new X(1.25,-1.75,.75)),this.controls.update()}resize(){const e=Math.max(1,this.container.clientWidth),t=Math.max(1,this.container.clientHeight);this.camera.aspect=e/t,this.camera.updateProjectionMatrix(),this.renderer.setSize(e,t,!1)}render(){this.renderer.render(this.scene,this.camera)}}const Yu=[{actual:"vx",target:"targetVx",label:"vx",unit:"m/s",floor:.5},{actual:"vy",target:"targetVy",label:"vy",unit:"m/s",floor:.5},{actual:"wz",target:"targetWz",label:"yaw",unit:"rad/s",floor:.8}];class KE{constructor(e,t=100){this.canvas=e,this.context=e.getContext("2d"),this.capacity=t,this.samples=[]}clear(){this.samples.length=0,this.draw()}push(e){this.samples.push({vx:e.vx,vy:e.vy,wz:e.wz,targetVx:e.targetVx,targetVy:e.targetVy,targetWz:e.targetWz}),this.samples.length>this.capacity&&this.samples.shift(),this.draw()}draw(){const e=this.context,{width:t,height:n}=this.canvas;e.clearRect(0,0,t,n),e.fillStyle="#0b131a",e.fillRect(0,0,t,n);const s={left:62,right:12,top:8,bottom:8},o=t-s.left-s.right,c=(n-s.top-s.bottom)/Yu.length,h=(f,d,p,g,_,x)=>{this.samples.length&&(e.save(),e.strokeStyle=p,e.lineWidth=2.5,e.lineJoin="round",e.lineCap="round",e.setLineDash(x?[7,5]:[]),e.beginPath(),this.samples.forEach((E,T)=>{const S=s.left+o*T/Math.max(1,this.capacity-1),y=g-c*.39*E[d]/_;T===0?e.moveTo(S,y):e.lineTo(S,y)}),e.stroke(),e.restore())};Yu.forEach((f,d)=>{const p=s.top+d*c,g=p+c/2,_=Math.max(f.floor,...this.samples.flatMap(x=>[Math.abs(x[f.actual]),Math.abs(x[f.target])]))*1.12;e.lineWidth=1;for(const x of[-1,-.5,0,.5,1]){const E=g-c*.39*x;e.strokeStyle=x===0?"#344852":"#1d2b34",e.beginPath(),e.moveTo(s.left,E),e.lineTo(t-s.right,E),e.stroke()}for(let x=0;x<=5;x++){const E=s.left+o*x/5;e.strokeStyle="#17252d",e.beginPath(),e.moveTo(E,p+5),e.lineTo(E,p+c-5),e.stroke()}e.fillStyle="#82939c",e.font="18px monospace",e.textAlign="left",e.fillText(f.label,6,p+27),e.fillStyle="#526771",e.font="13px sans-serif",e.fillText(f.unit,6,p+46),e.textAlign="right",e.fillText(`±${_.toFixed(2)}`,t-16,p+17),h(f,f.target,"#6b98c6",g,_,!0),h(f,f.actual,"#69e0c2",g,_,!1)})}}const ZE=/xbox|xinput|045e|microsoft|wireless controller/i;function JE(i,e=null,t=ZE){const n=[];for(const s of i||[])s&&n.push(s);return n.length?n.find(s=>`${s.index}|${s.id}`===e)||n.find(s=>s.mapping==="standard")||n.find(s=>t.test(s.id||""))||n.find(s=>(s.axes?.length||0)>=2)||n[0]:null}function So(i,e,t=.14){const n=i?.axes?.[e];return Number.isFinite(n)?Math.abs(n)<t?0:n:0}function QE(i){return i?`${i.index}|${i.id}`:null}function eM(i,e=null){if(e==="standard")return{leftX:0,leftY:1,rightX:2,deadZone:.14,reason:"override:standard"};if(e==="directinput")return{leftX:0,leftY:1,rightX:3,deadZone:.2,reason:"override:directinput"};const t=i?.axes||[];return i?.mapping==="standard"?{leftX:0,leftY:1,rightX:2,deadZone:.14,reason:"standard"}:t.length>=5&&Math.abs(t[2]+1)<.3&&Math.abs(t[3]||0)<.5?{leftX:0,leftY:1,rightX:3,deadZone:.2,reason:"trigger-at-axis2"}:{leftX:0,leftY:1,rightX:2,deadZone:.14,reason:t.length?"default":"no-axes"}}function tM(i){if(!i)return null;const e=i.id||"";return/xbox|xinput|045e|microsoft/i.test(e)?"Xbox 手柄":/dualshock|dualsense|playstation|054c/i.test(e)?"PlayStation 手柄":/switch|joy-?con|pro controller|057e/i.test(e)?"Switch 手柄":"手柄"}const nM=(i,e,t)=>Math.max(e,Math.min(t,i)),Ku=new Set(["q","w","e","a","s","d","arrowup","arrowdown","arrowleft","arrowright"]);function Wr(i,e){if(e===0){if(i.has("w")||i.has("arrowup"))return 1;if(i.has("s")||i.has("arrowdown"))return-1}else if(e===1){if(i.has("a")||i.has("arrowleft"))return 1;if(i.has("d")||i.has("arrowright"))return-1}else{if(i.has("q"))return 1;if(i.has("e"))return-1}return null}function Zu({keys:i,joystick:e,gamepadConnected:t,commandSpeed:n,ranges:s}){const o={};return["vx","vy","wz"].forEach((c,h)=>{let d=Wr(i,h);d===null&&(t?d=h===0?-e.left.y:h===1?-e.left.x:-e.right.x:h===0?d=-e.left.y:h===1?d=-e.left.x:d=-e.right.x);const[p,g]=s[c],_=nM(d*n[h],p,g);o[c]=Object.is(_,-0)?0:_}),o}function iM(i){return i?.isContentEditable||i?.tagName==="TEXTAREA"||i?.tagName==="SELECT"||i?.tagName==="INPUT"&&!["button","checkbox","radio"].includes(i.type)}class rM{constructor({$:e,ranges:t,onCommand:n,onResume:s,onNotice:o}){this.$=e,this.ranges=t,this.onCommand=n,this.onResume=s,this.onNotice=o,this.commandSpeed=[.4,.3,.5],this.keyboardKeys=new Set,this.joystick={left:{x:0,y:0},right:{x:0,y:0}},this.gamepadConnected=!1,this.gamepadActing=!1,this.gamepadLabel=null,this.lastGamepadKey=null,this.gamepadMissingSince=0,this.resolvedLayout=null,this.resolvedLayoutKey=null,this.hiddenPoller=null}install(){this.installJoystick("left-joystick","left"),this.installJoystick("right-joystick","right"),[["command-speed-vx",0],["command-speed-vy",1],["command-speed-wz",2]].forEach(([e,t])=>{const n=this.$(e),s=this.ranges[["vx","vy","wz"][t]];n.max=String(Math.max(Math.abs(s[0]),Math.abs(s[1]))),n.value=String(this.commandSpeed[t]),n.addEventListener("input",()=>{this.commandSpeed[t]=Number(n.value),this.recompute()}),n.addEventListener("pointerup",()=>n.blur())}),window.addEventListener("keydown",e=>{if(e.ctrlKey||e.metaKey||e.altKey||iM(e.target))return;const t=e.key.toLowerCase();Ku.has(t)&&(this.keyboardKeys.add(t),e.preventDefault(),this.onResume(),this.recompute())}),window.addEventListener("keyup",e=>{const t=e.key.toLowerCase();Ku.has(t)&&(this.keyboardKeys.delete(t),e.preventDefault(),this.recompute())}),window.addEventListener("blur",()=>{this.keyboardKeys.size&&(this.keyboardKeys.clear(),this.recompute())}),window.addEventListener("gamepadconnected",()=>{this.gamepadMissingSince=0,this.pollGamepad()}),window.addEventListener("gamepaddisconnected",()=>this.pollGamepad()),window.addEventListener("focus",()=>this.rescanGamepad()),window.addEventListener("pageshow",()=>this.rescanGamepad()),document.addEventListener("visibilitychange",()=>{document.hidden?this.hiddenPoller||(this.hiddenPoller=setInterval(()=>this.pollGamepad({silent:!0}),500)):this.rescanGamepad()}),this.updateUI()}inputAxis(e){const t=Wr(this.keyboardKeys,e);return t!==null?t:this.gamepadConnected?e===0?-this.joystick.left.y:e===1?-this.joystick.left.x:-this.joystick.right.x:e===0?-this.joystick.left.y:e===1?-this.joystick.left.x:-this.joystick.right.x}recompute(){const e=Zu({keys:this.keyboardKeys,joystick:this.joystick,gamepadConnected:this.gamepadConnected,commandSpeed:this.commandSpeed,ranges:this.ranges});this.onCommand(e),this.updateUI()}reset(){this.keyboardKeys.clear(),this.resetJoysticks(),this.recompute()}resetJoysticks(){for(const e of Object.values(this.joystick))e.x=0,e.y=0;this.syncJoystickVisuals()}installJoystick(e,t){const n=this.$(e),s=n.querySelector(".joystick-base"),o=n.querySelector(".joystick-knob");let c=null;const h=d=>{const p=s.getBoundingClientRect(),g=Math.max(1,p.width/2-o.offsetWidth/2-3);let _=d.clientX-(p.left+p.width/2),x=d.clientY-(p.top+p.height/2);const E=Math.hypot(_,x);E>g&&(_=_/E*g,x=x/E*g),Math.hypot(_,x)<g*.12&&(_=0,x=0);const T=this.joystick[t];T.x=_/g,T.y=x/g,this.recompute()},f=d=>{c===d.pointerId&&(c=null,this.joystick[t].x=0,this.joystick[t].y=0,n.hasPointerCapture(d.pointerId)&&n.releasePointerCapture(d.pointerId),this.recompute())};s.addEventListener("pointerdown",d=>{c===null&&(c=d.pointerId,n.setPointerCapture(c),h(d),d.preventDefault())}),n.addEventListener("pointermove",d=>{c===d.pointerId&&(h(d),d.preventDefault())}),n.addEventListener("pointerup",f),n.addEventListener("pointercancel",f)}joystickPosition(e){const t=this.joystick[e];if(e==="left"){const s=Wr(this.keyboardKeys,0),o=Wr(this.keyboardKeys,1);return{x:o===null?t.x:-o,y:s===null?t.y:-s}}const n=Wr(this.keyboardKeys,2);return{x:n===null?t.x:-n,y:t.y}}renderJoystick(e){const t=this.$(e==="left"?"left-joystick":"right-joystick"),n=t.querySelector(".joystick-base"),s=t.querySelector(".joystick-knob"),{x:o,y:c}=this.joystickPosition(e);t.classList.toggle("is-active",Math.hypot(o,c)>.05);const h=Math.max(1,n.getBoundingClientRect().width/2-s.offsetWidth/2-3);s.style.left=`calc(50% + ${o*h}px)`,s.style.top=`calc(50% + ${c*h}px)`}syncJoystickVisuals(){this.renderJoystick("left"),this.renderJoystick("right")}updateUI(){const e=this.keyboardKeys.size>0,t=Object.values(this.joystick).some(s=>Math.abs(s.x)>.001||Math.abs(s.y)>.001);this.$("control-source").textContent=e?"键盘 · 满幅":this.gamepadConnected?`${this.gamepadLabel||"手柄"} · ${this.gamepadActing?"摇杆中":"已连接"}`:t?"虚拟摇杆 · 线性":"待命",["vx","vy","wz"].forEach((s,o)=>{this.$(`command-speed-${s}-value`).textContent=`${this.commandSpeed[o].toFixed(2)} ${s==="wz"?"rad/s":"m/s"}`});const n=Zu({keys:this.keyboardKeys,joystick:this.joystick,gamepadConnected:this.gamepadConnected,commandSpeed:this.commandSpeed,ranges:this.ranges});this.$("left-joystick-value").textContent=`vx ${n.vx.toFixed(2)} · vy ${n.vy.toFixed(2)}`,this.$("right-joystick-value").textContent=`ω ${n.wz.toFixed(2)}`,this.syncJoystickVisuals()}pollGamepad({silent:e=!1}={}){const t=JE(navigator.getGamepads?.()||[],this.lastGamepadKey),n=performance.now();if(!t){this.gamepadMissingSince||(this.gamepadMissingSince=n),this.gamepadConnected&&n-this.gamepadMissingSince>1200&&(this.gamepadConnected=!1,this.gamepadActing=!1,this.resetJoysticks(),this.recompute(),!e&&!document.hidden&&this.onNotice("手柄已断开，指令已归零。"));return}this.gamepadMissingSince=0;const s=QE(t);this.lastGamepadKey=s,this.gamepadConnected||(this.gamepadConnected=!0,!e&&!document.hidden&&this.onNotice("手柄已连接：左摇杆移动，右摇杆转身；键盘优先。")),(s!==this.resolvedLayoutKey||!this.resolvedLayout)&&(this.resolvedLayout=eM(t,globalThis.simulatorGamepadLayout||null),this.resolvedLayoutKey=s);const o=this.resolvedLayout;this.joystick.left.x=So(t,o.leftX,o.deadZone),this.joystick.left.y=So(t,o.leftY,o.deadZone),this.joystick.right.x=So(t,o.rightX,o.deadZone),this.gamepadLabel=tM(t),this.gamepadActing=Math.abs(this.joystick.left.x)>.02||Math.abs(this.joystick.left.y)>.02||Math.abs(this.joystick.right.x)>.02||(t.buttons||[]).some(c=>c?.pressed),this.recompute()}rescanGamepad(){this.hiddenPoller&&(clearInterval(this.hiddenPoller),this.hiddenPoller=null),this.gamepadMissingSince=0,this.pollGamepad()}info(){return{connected:this.gamepadConnected,label:this.gamepadLabel,acting:this.gamepadActing,layout:this.resolvedLayout,keys:[...this.keyboardKeys],joystick:this.joystick,commandSpeed:[...this.commandSpeed],hiddenPolling:!!this.hiddenPoller}}}const sM=1.15,aM=4.8;function oM(i,e){return e.clone().sub(i).clampLength(0,sM)}class lM{constructor(e,t,n){this.view=e,this.simulation=t,this.onNotice=n,this.raycaster=new Rv,this.pointer=new Qe,this.plane=new si,this.start=new X,this.vector=new X,this.lastImpulse=new X,this.pointerId=null,this.arrow=new Dh(new X(1,0,0),new X,0,6938818,.13,.07),this.arrow.visible=!1,this.view.scene.add(this.arrow)}get active(){return this.pointerId!==null}install(){const e=this.view.renderer.domElement;e.addEventListener("pointerdown",n=>{if(n.button!==0||this.active)return;const s=this.hitRobot(n);if(!s)return;this.plane.setFromNormalAndCoplanarPoint(this.view.camera.getWorldDirection(new X),s.point);const o=this.raycaster.ray.intersectPlane(this.plane,new X);o&&(this.pointerId=n.pointerId,this.start.copy(o),this.vector.set(0,0,0),this.view.controls.enabled=!1,e.setPointerCapture(n.pointerId),e.style.cursor="grabbing",n.preventDefault(),n.stopImmediatePropagation())},!0),e.addEventListener("pointermove",n=>{if(!this.active){e.style.cursor=this.hitRobot(n)?"pointer":"";return}if(n.pointerId!==this.pointerId)return;this.updatePointer(n);const s=this.raycaster.ray.intersectPlane(this.plane,new X);if(!s)return;this.vector.copy(oM(this.start,s));const o=this.vector.length();this.arrow.position.copy(this.start),this.arrow.setDirection(o>.001?this.vector.clone().normalize():new X(1,0,0)),this.arrow.setLength(o,.13,.07),this.arrow.visible=!0,n.preventDefault(),n.stopImmediatePropagation()},!0);const t=n=>{!this.active||n.pointerId!==this.pointerId||(this.lastImpulse.copy(this.vector).multiplyScalar(aM),this.simulation.data.qvel[0]+=this.lastImpulse.x,this.simulation.data.qvel[1]+=this.lastImpulse.y,this.simulation.data.qvel[2]+=this.lastImpulse.z,this.lastImpulse.lengthSq()>.0025&&this.onNotice("已施加拖拽冲量；这是推动，不是搬运。倒地可按 R 复位。"),this.cancel(),e.hasPointerCapture(n.pointerId)&&e.releasePointerCapture(n.pointerId),n.preventDefault(),n.stopImmediatePropagation())};e.addEventListener("pointerup",t,!0),e.addEventListener("pointercancel",t,!0)}cancel(){this.pointerId=null,this.vector.set(0,0,0),this.arrow.visible=!1,this.view.controls.enabled=!0,this.view.renderer.domElement.style.cursor=""}updatePointer(e){const t=this.view.renderer.domElement.getBoundingClientRect();this.pointer.set((e.clientX-t.left)/t.width*2-1,-((e.clientY-t.top)/t.height)*2+1),this.raycaster.setFromCamera(this.pointer,this.view.camera)}hitRobot(e){this.updatePointer(e);const t=this.view.nodes.filter(n=>!n.collision).map(n=>n.mesh);return this.raycaster.intersectObjects(t,!1)[0]||null}}const Eo=i=>i.replace("left_","L ").replace("right_","R ").replaceAll("_"," ").replace("thigh","thigh").replace("ankle","ankle"),Hi=(i,e=2)=>`${i>=0?"+":""}${i.toFixed(e)}`;class cM{constructor(e,t){this.$=e,this.selected=0;const n=e("motor-joint-select");for(let s=0;s<t.joints.length;s++){const o=document.createElement("option");o.value=String(s),o.textContent=`${String(s+1).padStart(2,"0")} · ${t.joints[s]}`,n.append(o)}n.addEventListener("change",()=>{this.selected=Number(n.value),this.update(this.lastSnapshot)}),this.rows=t.joints.map((s,o)=>{const c=document.createElement("tr");c.title=s;const h=Array.from({length:4},()=>document.createElement("td"));return h[0].textContent=Eo(s),c.append(...h),c.addEventListener("click",()=>{this.selected=o,n.value=String(o),this.update(this.lastSnapshot)}),e("motor-table-body").append(c),{row:c,cells:h}})}update(e){if(!e)return;this.lastSnapshot=e;const{summary:t,joints:n}=e;for(let d=0;d<n.length;d++){const p=n[d],{row:g,cells:_}=this.rows[d];g.className=p.torqueOver||p.speedOver?"over":p.demandOver?"demand-over":"",_[1].textContent=`${Hi(p.velocity,1)} / ${p.velocityLimit}`,_[2].textContent=`${Hi(p.torque,1)} / ${p.effortLimit}`;const x=p.speedOver?"超速":p.torqueOver?"扭矩超":p.demandOver?"需求饱和":p.overSpeedSteps?"曾超速":p.overTorqueSteps?"曾扭矩超":p.overDemandSteps?"曾饱和":"正常";_[3].textContent=x,_[3].className=p.speedOver||p.torqueOver||p.overSpeedSteps||p.overTorqueSteps?"bad":p.demandOver||p.overDemandSteps?"warn":"good"}const s=t.peaks.torque,o=t.peaks.speed;this.$("motor-peak-torque").textContent=`${s.value.toFixed(2)} N·m`,this.$("motor-peak-torque-meta").textContent=`${Eo(s.joint)} · ${(s.utilization*100).toFixed(0)}% · ${s.time.toFixed(2)} s`,this.$("motor-peak-speed").textContent=`${o.value.toFixed(2)} rad/s`,this.$("motor-peak-speed-meta").textContent=`${Eo(o.joint)} · ${(o.utilization*100).toFixed(0)}% · ${o.time.toFixed(2)} s`,this.$("motor-over-summary").textContent=`超速 ${t.overSteps.speed} 子步/${t.overSeconds.speed.toFixed(2)}s · 实际扭矩 ${t.overSteps.torque} 子步 · PD需求 ${t.overSteps.demand} 子步`;const c=this.$("motor-status"),h=t.overSteps.speed+t.overSteps.torque>0;c.textContent=t.current.speedOver||t.current.torqueOver?"当前超限":t.current.demandOver?"PD需求饱和":h?"曾超限":t.overSteps.demand?"曾饱和":"限值内",c.className=`tag ${t.current.speedOver||t.current.torqueOver||h?"danger":t.current.demandOver||t.overSteps.demand?"warn":"good"}`;const f=n[this.selected]||n[0];this.$("motor-position").textContent=`${(f.position*180/Math.PI).toFixed(1)}°`,this.$("motor-position-meta").textContent=`目标 ${(f.target*180/Math.PI).toFixed(1)}°`,this.$("motor-velocity").textContent=`${Hi(f.velocity,2)} rad/s`,this.$("motor-velocity-meta").textContent=`${Hi(f.rpm,1)} rpm · 峰 ${f.peakSpeed.toFixed(2)} / ${f.velocityLimit}`,this.$("motor-torque").textContent=`${Hi(f.torque,2)} N·m`,this.$("motor-torque-meta").textContent=`PD ${Hi(f.demandTorque,1)} · 峰 ${f.peakTorque.toFixed(1)}/${f.peakDemandTorque.toFixed(1)} · 限 ${f.effortLimit}`,this.$("motor-power").textContent=`${Hi(f.power,2)} W`,this.$("motor-power-meta").textContent=`峰值 ${f.peakPower.toFixed(2)} W`}}const Je=i=>document.getElementById(i),$l="./",Ju=i=>`${$l}robot/${i}`,Qu={latest:`${$l}policy/latest.json`},zh={vx:[-.8,.8],vy:[-.6,.6],wz:[-.8,.8]},Mo="拖拽机器人施加冲量 · 拖动空白旋转视角 · 滚轮缩放",wi={vx:0,vy:0,wz:0},Xl=new KE(Je("telemetry-chart"));let Rt,pn,ji,pr,qi,ia,Kr,Vh="walking",Qt=!1,bo=!1,Ti=0,Ai=0,eh=0,$r=0,ca=0,th=0,Ki="walk",nh;function Zr(i,e){const t=Je("status-pill");t.className=`status-pill ${i}`,t.querySelector("span").textContent=e}function ua(i=Mo){clearTimeout(nh),Je("interaction-notice").textContent=i,i!==Mo&&(nh=setTimeout(()=>ua(Mo),4500))}function Ys(i,e){Je("loading-progress").style.width=`${Math.round(i*100)}%`,Je("loading-detail").textContent=e}function Hh(i){console.error(i),Qt=!1,Zr("error","启动失败"),Je("loading-overlay").classList.add("hidden"),Je("error-overlay").classList.remove("hidden"),Je("error-detail").textContent=i?.stack||String(i),window.__VIEWER_ERROR__=String(i?.stack||i)}function yl(i){for(const e of["vx","vy","wz"]){if(!Number.isFinite(i[e]))continue;const[t,n]=pr?.commandRanges?.[e]||zh[e];wi[e]=Math.max(t,Math.min(n,i[e]))}Rt?.setCommand(wi)}function Gh(){document.querySelectorAll("[data-mode]").forEach(i=>i.classList.toggle("active",i.dataset.mode===Ki))}function uM(i,e=!0){Ki=i,Gh(),e&&Rt&&Mi(Ki==="getup"?"fallen":"walking")}function Mi(i,e=null){if(!Rt)return;Vh=i,Ki=i==="fallen"?"getup":"walk",Gh(),ia?.cancel(),qi?.reset();const t=Rt.reset(i,e);Rt.setCommand(wi),Kr?.update(Rt.actuatorTelemetry()),Ti=0,Xl.clear(),pn?.home(Rt.data),Je("tracking-state").textContent=i==="fallen"?"恢复中":"已复位",Je("tracking-state").className=`tag ${i==="fallen"?"warn":"neutral"}`,Je("footer-physics").textContent=`MuJoCo 3.16 · ${t}`}function oi(){Rt&&(Qt=!Qt,Ti=0,Ai=performance.now(),$r=Ai,ca=0,Zr(Qt?"":"paused",Qt?"实时仿真":"已暂停"),Je("pause-button").textContent=Qt?"暂停":"继续",Je("pause-button").setAttribute("aria-label",Qt?"暂停":"继续"))}function hM(i){const e=Rt.telemetry();Je("root-height").textContent=e.height.toFixed(3),Je("realtime-rate").textContent=th.toFixed(2),Je("contact-count").textContent=e.contacts,Je("sim-time").textContent=e.time.toFixed(1);for(const n of["vx","vy","wz"]){const s=n[0].toUpperCase()+n.slice(1);Je(`target-${n}`).textContent=e[`target${s}`].toFixed(3),Je(`actual-${n}`).textContent=e[n].toFixed(3)}Je("vx-error").textContent=e.vxError.toFixed(3),Je("vy-error").textContent=e.vyError.toFixed(3),Je("yaw-error").textContent=e.yawError.toFixed(3),Xl.push(e),qi?.updateUI(),Kr?.update(Rt.actuatorTelemetry());const t=Je("tracking-state");if(Ki==="getup")t.textContent=e.upright?"已起身":"恢复中",t.className=`tag ${e.upright?"good":"warn"}`;else if(Math.hypot(e.targetVx,e.targetVy)<.02&&Math.abs(e.targetWz)<.02)t.textContent=e.upright?"站立":"低姿态",t.className=`tag ${e.upright?"good":"warn"}`;else{const n=e.vxError<.2&&e.vyError<.2&&e.yawError<.25;t.textContent=n?"追踪良好":"误差偏大",t.className=`tag ${n?"good":"warn"}`}i-$r>=700&&(th=ca*.02*1e3/(i-$r),$r=i,ca=0)}function Wh(i){if(requestAnimationFrame(Wh),!Rt||!pn)return;const e=Ai?Math.min((i-Ai)/1e3,.12):0;if(Ai=i,qi?.pollGamepad(),Qt){Ti+=e;let t=0;try{for(;Ti>=.02&&t<5;)Rt.policyStep(),Ti-=.02,ca++,t++;t===5&&(Ti=0)}catch(n){Hh(n)}}pn.sync(Rt.data,wi),pn.render(),i-eh>100&&(hM(i),eh=i)}function Sl(i){Je("policy-name").textContent=i.manifest.label,Je("policy-iteration").textContent=`ITER ${i.manifest.iteration}`,Je("policy-select").value="latest"}async function $h(i){if(!Rt||!Qu[i])return;const e=Je("policy-select"),t=Qt;Qt&&oi(),e.disabled=!0;try{const n=await ha.load(Qu[i]);ji=n,Rt.policy=n,Sl(n),Mi(Vh),Zr("paused",`已切换 ${n.manifest.iteration}`)}catch(n){console.error(n),Sl(ji),Zr("error","策略加载失败")}finally{e.disabled=!1,Ti=0,t&&!Qt&&oi()}return ji.manifest.iteration}function dM(){qi=new rM({$:Je,ranges:zh,onCommand:yl,onResume:()=>{Rt&&!Qt&&oi()},onNotice:ua}),qi.install(),Je("stand-button").addEventListener("click",()=>qi.reset()),document.querySelectorAll("[data-mode]").forEach(i=>i.addEventListener("click",()=>uM(i.dataset.mode))),Je("pause-button").addEventListener("click",oi),Je("reset-button").addEventListener("click",()=>Mi(Ki==="getup"?"fallen":"walking")),Je("home-button").addEventListener("click",()=>pn?.home(Rt.data)),Je("walking-reset").addEventListener("click",()=>Mi("walking")),Je("standing-reset").addEventListener("click",()=>Mi("standing")),Je("fallen-reset").addEventListener("click",()=>Mi("fallen")),Je("push-button").addEventListener("click",()=>Rt?.applyPush()),Je("motor-reset-peaks").addEventListener("click",()=>{Rt?.clearActuatorPeaks(),Kr?.update(Rt?.actuatorTelemetry())}),Je("show-collisions").addEventListener("change",i=>pn?.showCollisions(i.target.checked)),Je("follow-camera").addEventListener("change",i=>{pn&&(pn.follow=i.target.checked)}),Je("policy-select").addEventListener("change",i=>$h(i.target.value)),window.addEventListener("keydown",i=>{const e=i.target;if(e?.isContentEditable||["INPUT","TEXTAREA","SELECT"].includes(e?.tagName)||i.ctrlKey||i.metaKey||i.altKey)return;const t=i.key.toLowerCase();t===" "&&(i.preventDefault(),i.repeat||oi()),t==="r"&&(i.preventDefault(),i.repeat||Mi(Ki==="getup"?"fallen":"walking"))}),document.addEventListener("visibilitychange",()=>{Ai=performance.now(),Ti=0,document.hidden?Qt&&(bo=!0,oi()):bo&&(bo=!1,oi())})}async function fM(){dM(),yl(wi),Xl.draw();try{Ys(.03,"读取最新导出策略与原生资产清单…");const i=await IE($l);pr=i.assets,ji=i.policy,Sl(ji),Je("policy-select").disabled=!1,Rt=await Hl.create(pr,ji,Ju,(e,t)=>Ys(.05+e*.62,t)),Rt.setCommand(wi),Kr=new cM(Je,pr),Kr.update(Rt.actuatorTelemetry()),pn=await Wl.create(Je("viewport"),pr,Rt.model,Ju,(e,t)=>Ys(.68+e*.3,t)),ia=new lM(pn,Rt,ua),ia.install(),pn.home(Rt.data),pn.sync(Rt.data,wi),pn.render(),ua(),window.__ROBORIGO__={simulation:Rt,scene:pn,assets:pr,command:wi,controls:qi,drag:ia,get policy(){return ji},selectPolicy:$h,reset:Mi,setCommand:yl,actuatorTelemetry:()=>Rt.actuatorTelemetry(),pause:()=>{Qt&&oi()},resume:()=>{Qt||oi()},get running(){return Qt}},window.__VIEWER_READY__=!0,Ys(1,"原生仿真已就绪"),Zr("","实时仿真"),Qt=!0,Ai=performance.now(),$r=Ai,setTimeout(()=>Je("loading-overlay").classList.add("done"),180),requestAnimationFrame(Wh)}catch(i){Hh(i)}}fM();const pM=Object.freeze(Object.defineProperty({__proto__:null},Symbol.toStringTag,{value:"Module"}));
//# sourceMappingURL=index-BtC38tiX.js.map
