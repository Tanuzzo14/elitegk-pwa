// Parti ancora disegnate dal motore dell'app attuale (HTML già protetto con esc()), con lo stile vecchio limitato a .lg.
// data-ic riattiva le icone a linee dentro l'albero di React. Si tolgono una alla volta man mano che diventano componenti.
export default function Host({html, page = false}) {
  if (!html) return null;
  return page
    ? <div className="lg zh" data-ic><main dangerouslySetInnerHTML={{__html: html}}/></div>
    : <div className="lg zh" data-ic dangerouslySetInnerHTML={{__html: html}}/>;
}
