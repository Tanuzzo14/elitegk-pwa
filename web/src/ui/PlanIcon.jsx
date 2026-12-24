// Icona a linee già pronta dal BFF (emoji del piano → stesso dizionario Lucide dell'app attuale).
export default function PlanIcon({svg}) {
  if (!svg) return null;
  return <span aria-hidden="true" className="zpi" style={{display: "inline-flex", width: 22, height: 22, flexShrink: 0, color: "var(--color-text-secondary)"}} dangerouslySetInnerHTML={{__html: svg}}/>;
}
