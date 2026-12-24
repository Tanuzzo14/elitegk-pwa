// Punto d'appoggio per la guida di Zeno (data-tut): un contenitore senza stile attorno a una parte dello schermo.
export default function Spot({id, children}) { return <section data-tut={id}>{children}</section>; }
