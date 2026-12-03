(function(){
    // Año
    var y=document.getElementById('year'); if(y) y.textContent=new Date().getFullYear();

    // Header scroll + back-to-top
    var hdr=document.getElementById('hdr'), toTop=document.getElementById('toTop');
    window.addEventListener('scroll',function(){
        var s=window.scrollY;
        hdr.classList.toggle('scrolled', s>20);
        toTop.classList.toggle('show', s>500);
    },{passive:true});
    toTop.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'});});

    // Menú móvil
    var burger=document.getElementById('burger'), nav=document.getElementById('nav');
    burger.addEventListener('click',function(){
        var open=nav.classList.toggle('open');
        burger.setAttribute('aria-expanded', open?'true':'false');
    });
    nav.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){
        nav.classList.remove('open'); burger.setAttribute('aria-expanded','false');
    });});

    // Reveal on scroll
    var io=new IntersectionObserver(function(es){
        es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} });
    },{threshold:.12});
    document.querySelectorAll('.reveal').forEach(function(el){io.observe(el);});

    // YouTube lazy
    document.querySelectorAll('[data-youtube]').forEach(function(c){
        function load(){
            var id=c.getAttribute('data-youtube');
            var f=document.createElement('iframe');
            f.src='https://www.youtube.com/embed/'+id+'?autoplay=1&rel=0';
            f.setAttribute('frameborder','0');
            f.setAttribute('allow','accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
            f.setAttribute('allowfullscreen','');
            f.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0';
            c.innerHTML=''; c.appendChild(f);
        }
        c.addEventListener('click',load);
        c.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();load();}});
    });

    // Clics a WhatsApp → GA4: evento "click_whatsapp" con la página y el lugar del botón (para saber qué genera consultas)
    function origenWA(a){
        if(a.closest('header')) return 'header';
        if(a.classList.contains('fab-wa')) return 'flotante';
        var zonas=[['.hero','hero'],['.pdp','ficha'],['.card','card_modelo'],['.faq','faq'],['.cta-final','cierre'],['footer','footer']];
        for(var i=0;i<zonas.length;i++){ if(a.closest(zonas[i][0])) return zonas[i][1]; }
        return 'otro';
    }
    document.querySelectorAll('a[href*="wa.me/"]').forEach(function(a){a.addEventListener('click',function(){
        if(typeof gtag==='function') gtag('event','click_whatsapp',{origen:origenWA(a),pagina:location.pathname,transport_type:'beacon'});
    });});

    // Botón de arrepentimiento: arma el pedido y lo abre en WhatsApp o en el mail (el sitio no guarda datos)
    var fa=document.getElementById('form-arrep');
    if(fa){
        fa.addEventListener('submit',function(e){
            e.preventDefault();
            var malos=[].filter.call(fa.querySelectorAll('[required]'),function(c){ var ok=c.value.trim()!==''; c.setAttribute('aria-invalid',ok?'false':'true'); return !ok; });
            if(malos.length){ malos[0].focus(); return; }
            var d=new FormData(fa), l=['Hola EcotrailPilar. Quiero arrepentirme de mi compra y revocarla (botón de arrepentimiento).',
                'Nombre: '+d.get('nombre'), 'Contacto: '+d.get('contacto'), 'Producto: '+d.get('producto'), 'Dónde lo compré: '+d.get('canal')];
            if(d.get('fecha')) l.push('Fecha de compra o entrega: '+d.get('fecha').split('-').reverse().join('/'));
            if((d.get('comentario')||'').trim()) l.push('Comentario: '+d.get('comentario').trim());
            l.push('Por favor, envíenme el código de revocación.');
            var txt=l.join('\n'), via=(e.submitter&&e.submitter.value)||'wa';
            if(via==='mail') location.href='mailto:cmvmicrologistica@gmail.com?subject='+encodeURIComponent('Botón de arrepentimiento: revocación de compra')+'&body='+encodeURIComponent(txt);
            else window.open('https://wa.me/5491159484880?text='+encodeURIComponent(txt),'_blank','noopener');
            document.getElementById('arrep-ok').hidden=false;
        });
    }

    // Promos por tiempo limitado (hoy no hay ninguna activa). Para activar una, poner en el <head>:
    // <script>window.PROMO_FIN='AAAA-MM-DDT23:59:59-03:00';if(Date.now()<Date.parse(window.PROMO_FIN))document.documentElement.classList.add('promo-on');</script>
    // y marcar con data-promo lo que se ve solo durante la promo (y con promo-off lo que se esconde mientras dura).
    // Al terminar, borrar ese marcado: el HTML lo leen Google y ChatGPT aunque el visitante no lo vea.
    var fin=Date.parse(window.PROMO_FIN||''), relojes=document.querySelectorAll('[data-countdown]');
    if(fin && document.documentElement.classList.contains('promo-on')){
        var tic=function(){
            var ms=fin-Date.now();
            if(ms<=0){ document.documentElement.classList.remove('promo-on'); clearInterval(reloj); return; }
            var d=Math.floor(ms/864e5), h=Math.floor(ms%864e5/36e5), m=Math.floor(ms%36e5/6e4);
            var txt='quedan '+(d?d+' d ':'')+(d||h?h+' h ':'')+(m<10&&(d||h)?'0':'')+m+' min';
            relojes.forEach(function(r){ r.textContent=txt; });
        };
        var reloj=setInterval(tic,20000); tic();
    }
    document.querySelectorAll('[data-promo-cta]').forEach(function(a){a.addEventListener('click',function(){
        if(typeof gtag==='function') gtag('event','promo_click',{promo:a.getAttribute('data-promo-cta')});
    });});

    // Cookie consent
    var ck=document.getElementById('cookie'), ok=document.getElementById('cookieOk');
    if(ck && ok){
        if(!localStorage.getItem('cookie-consent')) ck.style.display='block';
        ok.addEventListener('click',function(){localStorage.setItem('cookie-consent','1'); ck.style.display='none';});
    }
})();
