// Un template se vuelve a montar en cada navegación: la sección nueva entra con un fundido suave.
export default function PanelTemplate({ children }: { children: React.ReactNode }) {
  return <div className="admin-enter">{children}</div>;
}
