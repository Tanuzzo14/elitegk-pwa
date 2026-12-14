"""Controlli aggiuntivi chiamati da ui_smoke.py dentro ogni pagina demo."""
import json, os

BENCH = json.load(open(os.path.join(os.path.dirname(__file__), "food_bench.json"), encoding="utf8"))["casi"]


async def run(pg, tag, check, out):
    # il giro guidato della demo non deve partire da solo durante i controlli (lo proviamo a parte, sotto)
    await pg.evaluate("sessionStorage.setItem('tutd',1);tutEnd()")
    if tag.endswith("_390") and tag.startswith("pt"):
        # banco di prova dell'elenco rapido: una volta sola
        for txt, lo, hi in BENCH:
            k = await pg.evaluate("(t=>{const R=afLocal(t);return Math.round(R.items.reduce((a,x)=>a+(x.k||0)*(x.m||1),0))})(%s)" % json.dumps(txt))
            check(lo <= k <= hi, "banco di prova «%s»: %d kcal (atteso %d–%d)" % (txt, k, lo, hi))
        # risposta dell'IA con il vecchio errore (80 g a crudo × valori da cotto): si passa al piatto dell'elenco e si chiede la porzione
        r = await pg.evaluate("""(()=>{const L=afFromAI([{n:"Pasta al pesto",q:"1 piatto",g:80,k:210,p:6,c:30,f:7,k100:262,qd:false,mis:"piatto",chk:1,src:"ai"}],"pasta al pesto");const x=L[0];afPer(x);return {n:x.n,ask:x.ask,fi:x.fi,opts:afOpts(x).map(o=>Math.round((x.k100||0)*o[1]/100))}})()""")
        check(r["ask"] == 1 and r["fi"] >= 0, "piatto da controllare: domanda della porzione con l'elenco (%s)" % r)
        check(any(450 <= k <= 800 for k in r["opts"]), "piatto da controllare: c'è una porzione plausibile %s" % r["opts"])
    # guida di Zeno: tutti i passi fino alla fine, senza errori
    for k in ["p", "c"]:
        n = await pg.evaluate("(k=>{tutEnd();tutStart(k);let i=0;while(TU&&i<10){tutGo(1);i++}return i})('%s')" % k)
        check(n >= 1 and await pg.evaluate("!TU&&!document.getElementById('tuo')"), tag + ": guida " + k + " completa (%d passi)" % n)
    await pg.evaluate("fbCard('af')")
    check(await pg.evaluate("!!document.getElementById('fbc')"), tag + ": domanda di feedback")
    await pg.evaluate("document.getElementById('fbc').remove()")
    # scheda atletica nella demo: équipe di riabilitazione, documenti e indicazioni
    cid = await pg.evaluate("(()=>{const c=PD.clients.find(c=>c.scope!='m'&&cxTabs(c).some(t=>t[0]=='at'));return c?c.id:0})()")
    if cid:
        await pg.evaluate("pcS(%d,'at')" % cid)
        await pg.wait_for_timeout(500)
        await pg.evaluate("cxTab('at')")
        await pg.wait_for_timeout(800)
        check(await pg.evaluate("!!document.querySelector('#atfiles')&&document.querySelector('#atfiles').innerText.includes('Dott. Paolo Neri')"), tag + ": scheda atletica, riabilitazione e documenti")
        await pg.screenshot(path=out + "/" + tag + "_atletica.png")
        await pg.evaluate("closeS()")
    # studio nella demo: agenda di tutti, fissare per un collega, gestione
    await pg.evaluate("go('x')")
    await pg.wait_for_timeout(600)
    check(await pg.evaluate("!!document.querySelector('#dk-st,#stp')"), tag + ": riquadro studio")
    n = await pg.evaluate("(()=>{tutEnd();tutStart('s');let i=0;while(TU&&i<10){tutGo(1);i++}return i})()")
    check(n >= 1, tag + ": guida dello studio (%d passi)" % n)
    # calendario dello studio direttamente nel pannello (titolare): colonne, colori, creazione rapida come in Teams
    check(await pg.evaluate("!!document.getElementById('cal-st')"), tag + ": calendario dello studio nel pannello")
    await pg.evaluate("calSet('st','d',iso(addD(today(),1)))")
    await pg.wait_for_timeout(300)
    check(await pg.evaluate("document.querySelectorAll('#cal-st .calcol').length") >= 3, tag + ": vista giorno, una colonna per professionista")
    await pg.evaluate("calSet('st','w')")
    await pg.wait_for_timeout(300)
    t = await pg.evaluate("[...document.querySelectorAll('#cal-st .cale b')].map(e=>e.textContent).join('|')")
    check(" con Marco Gallo" in t, tag + ": titolo «di Tizio con Caio» (%s)" % t[:80])
    cols = await pg.evaluate("[...new Set([...document.querySelectorAll('#cal-st .cale')].map(e=>e.style.getPropertyValue('--c')))].length")
    check(cols >= 2, tag + ": colori diversi per professionista (%d)" % cols)
    n0 = await pg.evaluate("document.querySelectorAll('#cal-st .cale').length")
    await pg.evaluate("calQuick('st',{d:iso(addD(today(),1)),t:'07:15',dur:45,p:-1})")
    await pg.wait_for_timeout(300)
    check(await pg.evaluate("$('cqt').value=='07:15'&&$('cqp').value=='-1'&&$('cqu').value=='45'&&$('cqc').options.length==3"), tag + ": finestrella rapida con ora, durata, professionista e i suoi clienti")
    await pg.evaluate("calQSave()")
    await pg.wait_for_timeout(700)
    check(await pg.evaluate("document.querySelectorAll('#cal-st .cale').length") == n0 + 1 and await pg.evaluate("!$('calq')"), tag + ": appuntamento fissato dal calendario")
    await pg.evaluate("calQuick('st',{d:iso(addD(today(),2)),t:'09:00',dur:60,p:-2});calQMore()")
    await pg.wait_for_timeout(300)
    check(await pg.evaluate("$('agt').value=='09:00'&&$('stp2').value=='-2'"), tag + ": «Altri dettagli» apre la scheda completa già compilata")
    await pg.evaluate("calBack('st')")
    await pg.evaluate("stMg()")
    await pg.wait_for_timeout(300)
    await pg.evaluate("stColor(-1,'#C2185B')")
    await pg.wait_for_timeout(400)
    check(await pg.evaluate("STU.members.find(m=>m.uid==-1).col=='#C2185B'"), tag + ": colore scelto dal titolare")
    await pg.evaluate("closeS()")
    # la tua agenda e quella del cliente nel calendario
    await pg.evaluate("agLoad(1)")
    await pg.wait_for_timeout(400)
    await pg.evaluate("STU={studio:null};rd()")
    await pg.wait_for_timeout(300)
    check(await pg.evaluate("!!document.getElementById('cal-pro')"), tag + ": senza studio, la tua agenda nel pannello")
    await pg.evaluate("calOpen({...agCfg(),h:0});calSet('pro','w')")  # la settimana: gli appuntamenti demo di oggi dipendono dall'ora
    await pg.wait_for_timeout(400)
    check(await pg.evaluate("!!document.querySelector('.calw')&&document.querySelectorAll('.cale').length>0"), tag + ": la tua agenda nel calendario")
    await pg.screenshot(path=out + "/" + tag + "_calendario.png")
    await pg.evaluate("""(()=>{const t=Date.now();AG.me=[{id:91,pro:5,at:t+26*36e5,dur:45,kind:"all",place:"Studio",note:"",st:"ok",pn:"Marco Gallo",col:"#E8590C"}];apAll()})()""")
    await pg.wait_for_timeout(400)
    check(await pg.evaluate("[...document.querySelectorAll('.cale b')].some(e=>e.textContent=='Allenamento con Marco Gallo')"), tag + ": il cliente vede «Allenamento con Marco Gallo»")
    await pg.evaluate("closeS();STU=null;stLoad(1)")
    await pg.wait_for_timeout(500)
    await pg.evaluate("stMg()")
    await pg.wait_for_timeout(300)
    check(await pg.evaluate("!!document.getElementById('stinv')&&document.querySelectorAll('.calsw').length>=2"), tag + ": gestione dello studio con i colori")
    await pg.evaluate("closeS()")
    # errori del server tradotti in frasi (mai «server» o «nf» a schermo)
    t = await pg.evaluate("[errTxt({e:'server'},500).e,errTxt({},502).e,errTxt({e:'Password non corretta'},401).e]")
    check("server" not in t[0] and t[1] and t[2] == "Password non corretta", tag + ": messaggi d'errore leggibili " + str(t))
    # inviti dello studio: link leggibile e campo del nome a larghezza piena
    await pg.evaluate("stMg()")
    await pg.wait_for_timeout(300)
    await pg.evaluate("stInvite('pro')")
    await pg.wait_for_timeout(500)
    wl = await pg.evaluate("[$('stu').getBoundingClientRect().width,$('stnm').getBoundingClientRect().width,$('shc').getBoundingClientRect().width]")
    check(wl[0] > wl[2] * 0.4 and wl[1] > wl[2] * 0.4, tag + ": campi dell'invito larghi %s" % wl)
    await pg.screenshot(path=out + "/" + tag + "_invito.png")
    await pg.evaluate("closeS()")
    # giro guidato della demo: tutti i passi trovano la schermata da evidenziare
    await pg.evaluate("tutEnd();closeS();go('x')")
    await pg.wait_for_timeout(400)
    await pg.evaluate("tutStart('d')")
    await pg.wait_for_timeout(700)
    miss = []
    for i in range(12):
        st = await pg.evaluate("TU?[TU.i,TU.S.length,!!TU.S[TU.i].s,!!document.querySelector('.tuh')]:null")
        if not st:
            break
        if st[2] and not st[3]:
            miss.append(st[0])
        await pg.evaluate("tutGo(1)")
        await pg.wait_for_timeout(650)
    check(not miss and await pg.evaluate("!TU"), tag + ": giro guidato completo (passi senza evidenziazione: %s)" % miss)
    # consulti: elenco con sollecito, messaggio pronto, risposta registrata
    if tag.startswith("nu"):
        cid = await pg.evaluate("(PD.clients.find(c=>c.info&&c.info.clin&&(c.info.clin.ref||[]).some(r=>r.st=='a'&&r.d<iso(addD(today(),-20))))||{}).id||0")
        if cid:
            check(await pg.evaluate("PD.clients.find(c=>c.id==%d).nd.some(n=>n.b=='Sollecita')" % cid), tag + ": consulto senza risposta tra le priorità")
            await pg.evaluate("pcS(%d,'cl')" % cid)
            await pg.wait_for_timeout(500)
            await pg.evaluate("cxTab('cl')")
            await pg.wait_for_timeout(1000)
            check(await pg.evaluate("document.getElementById('clrefs').innerText.includes('Sollecita')&&document.getElementById('clrefs').innerText.includes('Risposta dal link')"), tag + ": consulto con sollecito e risposta dal link")
            i = await pg.evaluate("clOf().ref.findIndex(r=>r.st=='a'&&r.d<iso(addD(today(),-20)))")
            await pg.evaluate("clRefSend(%d)" % i)
            await pg.wait_for_timeout(300)
            m0 = await pg.evaluate("$('clmsg').value")
            await pg.evaluate("document.querySelector('#clcks input[data-k=out]').click()")
            m1 = await pg.evaluate("$('clmsg').value")
            check("parere su" in m0 and "fuori dall" not in m0 and "fuori dall" in m1, tag + ": messaggio pronto, dati solo se scelti")
            await pg.evaluate("clRefAns(%d,(CX.fl.ind[0]||{}).id)" % i)
            await pg.wait_for_timeout(300)
            await pg.click("#clok")
            await pg.wait_for_timeout(1200)
            check(await pg.evaluate("clOf().ref[%d].st=='f'&&!!clOf().ref[%d].ans" % (i, i)), tag + ": risposta registrata, consulto chiuso")
            await pg.evaluate("closeS()")
