import Script from 'next/script';

export interface Props {
  enabled: Boolean;
  id: String;
  domains: String
}

/**
 * Personyze, injected via next/script rather than react-helmet — see the note in
 * gtm.tsx for why helmet was removed. Both vendor snippets are unchanged.
 *
 * NEXT_PUBLIC_PERSONYZE_HIDE=true selects the anti-flicker variant, which hides
 * the page (`body {visibility:hidden}`) until Personyze responds or a 2s timeout
 * fires. That is a deliberate trade of FCP for flicker and should stay off unless
 * someone has explicitly decided otherwise.
 */
function Personyze({
	enabled = false,
	id,
	domains
}: Props): React.JSX.Element {
	if (!enabled || !id) return <></>;

	// if (process.env.NEXT_PUBLIC_PERSONYZE_HIDE != 'true') {
	// 	return (
	// 		<Script id="personyze" strategy="afterInteractive">
	// 			{`window._S_T ||
	// 			(function(d){
	// 				var s = d.createElement('script'),
	// 					u = s.onload===undefined && s.onreadystatechange===undefined,
	// 					i = 0,
	// 					f = function() {window._S_T ? (_S_T.async=true) && _S_T.setup(6276, "connexuscu.org *.connexuscu.org") : i++<120 && setTimeout(f, 600)},
	// 					h = d.getElementsByTagName('head');
	// 				s.async = true;
	// 				s.src = '\/\/counter.personyze.com\/stat-track-lib.js';
	// 				s.onload = s.onreadystatechange = f;
	// 				(h && h[0] || d.documentElement).appendChild(s);
	// 				if (u) f();
	// 			})(document);`}
	// 		</Script>
	// 	);
	// }

	return (
		<>
			<link rel="preconnect" href="https://count.personyze.com" />
			<link rel="preconnect" href="https://counter2.personyze.com" />
			<Script id="personyze-hold" strategy="afterInteractive" src={`https://counter2.personyze.com/js/${id}/default/hold-0.js`}></Script>
			<Script id="personyze-antiflicker" strategy="afterInteractive">
				{`(function(w,d,p,E){var M='pz_ps_${id}',B='pz_ea_off_${id}',P,n,s,f,g,u,l,q,o,v,h,i,F,L;function H(){var s=d.getElementById('pz-prehide'),t,i;if(!p.length)return;if(s){t=s.textContent;i=t.indexOf('{');s.textContent=t.slice(0,i)+','+p.join(',')+t.slice(i)}else{s=d.createElement('style');s.id='pz-prehide';s.textContent=p.join(',')+'{visibility:hidden!important}';(d.head||d.documentElement).appendChild(s)}}function R(){var s=d.getElementById('pz-prehide'),t,i,k,j;if(!s)return;t=s.textContent;i=t.indexOf('{');if(i<1)return;k=','+t.slice(0,i)+',';for(j=0;j<p.length;j++)while(k.indexOf(','+p[j]+',')>=0)k=k.replace(','+p[j]+',',',');k=k.slice(1,-1);if(k.trim())s.textContent=k+t.slice(i);else s.parentNode.removeChild(s)}g=function(k){var v=d.cookie.match(new RegExp('\\b'+k+'=([^;]+)'));if(v)return v[1];try{l=w.localStorage;v=l&&l.getItem(k+'.exp');if(l&&(v==null||+v>Date.now()))return l.getItem(k)||''}catch(x){}return ''};F=function(k){return /(?:^|&)off=1(?:&|$)/.test(decodeURIComponent(g(k)))};try{if(d.readyState!='loading'||PerformanceObserver.supportedEntryTypes.indexOf('paint')==-1||performance.getEntriesByType('paint').length||w._S_T_EA_PENDING||F('stat_track_off')||F('stat_track_u_id'))return;if(w._S_T_EA||w._S_T_SSR||w._S_T_LP||d.prerendering||/[?&#](?:_S_T|personyze|_pz_lp)=/.test(location.href)||w.sessionStorage&&sessionStorage.getItem('_S_T.preview')||localStorage.getItem(B)*1e3>Date.now()){if(localStorage.getItem(M)*1e3>Date.now())H();return}}catch(x){return}if(w._S_T_HOLD&&!w._S_T_HOLD.e)return;H();try{l=w.localStorage||null}catch(x){l=null}q=l?l.getItem('stat_track_sessions')||'':(d.cookie.match(/\bstat_track_sessions=([^;]+)/)||[])[1]||'';o=screen;v=innerWidth>innerHeight&&navigator.vendor=='Apple Computer, Inc.'&&(/\biPhone\b|\biPad\b/.test(navigator.userAgent)||navigator.maxTouchPoints>1);h=0;for(i=0,f=8;i<d.title.length;i++){if(i==4)f=7;u=(d.title.charCodeAt(i)^i)&255;s=h&(255<<(32-f));h^=s;h=(h<<f)^(s>>(32-f))^u}n=(Date.now().toString(36)+Math.random().toString(36).slice(2)).slice(0,20);u=new Date;f=w._S_T_FP;f=typeof f=='string'&&f.length<=64&&/^(?:\/[\w-]+){1,4}$/.test(f)?location.host+f:'count.personyze.com';u='//'+f+'/stat-track-log-visit.js.php?ea=1&sr=${id}&n='+n+'&tm='+(Math.floor(u.getTime()/1e3)-u.getTimezoneOffset()*60)+'&ur='+E(location.href)+'&rf='+E(d.referrer)+'&sc='+(v?o.height+'x'+o.width:o.width+'x'+o.height)+'x'+o.colorDepth+'&th='+h+'&pl='+E(navigator.platform)+'&u='+E(g('stat_track_u_id'))+'&s='+E(g('_stat_track_s_id'))+'&sp='+E(q)+(w._S_T_PROXY_BUFFER_KEY?'&dg='+E(w._S_T_PROXY_BUFFER_KEY):'');try{L=d.documentElement.lang;L=typeof L=='string'&&/^\s*([a-z]{2})(?:[-_][a-z0-9]{1,8})*\s*$/i.exec(L);if(L)u+='&hl='+L[1].toLowerCase()}catch(x){}P=w._S_T_EA_PENDING={n:n,at:Date.now(),done:0,p:p};f=function(e){var a=w._S_T_EA;if(P.done)return;P.done=1;if(!a||a.n!=n){a=w._S_T_EA={v:1,n:n,off:1,err:e};R();w._S_T&&w._S_T.ea_take&&w._S_T.ea_take(a)}else if(a.off)R()};setTimeout(function(){f(2)},2e4);s=d.createElement('script');s.async=true;s.setAttribute('fetchpriority','high');s.onload=function(){f(0)};s.onerror=function(){f(1)};try{s.src=u;(d.head||d.documentElement).appendChild(s)}catch(x){f(1)}})(window,document,(window._S_T_HOLD&&window._S_T_HOLD.p||[]),encodeURIComponent)`}
			</Script>
			<Script id="personyze-prehide" strategy="afterInteractive">{`setTimeout(function(){var e=document.getElementById('pz-prehide');e&&e.parentNode.removeChild(e)},3000)`}</Script>
			<Script id="personyze-setup" strategy="afterInteractive">
			{`window._S_T || function(s)
			{	s.async = true;
				s.src = '//counter.personyze.com/stat-track-lib.js';
				s.onload = function()
				{	_S_T.async = true;
					_S_T.setup(${parseInt(id.toString())}, "connexuscu.org *.connexuscu.org");
				};
				(document.querySelector('head') || document.documentElement).appendChild(s);
			}(document.createElement('script'));`}
			</Script>
		</>
	);
}

export default Personyze;
