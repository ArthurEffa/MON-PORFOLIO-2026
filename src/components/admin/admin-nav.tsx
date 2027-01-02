import { Link } from "@tanstack/react-router";
import { BriefcaseBusiness, ChartNoAxesColumn, FilePlus2, FolderKanban, GraduationCap, Images, Layers3, LayoutDashboard, Settings, Type, UserRound } from "lucide-react";

const groups = [
  {
    title: "Contenu du site",
    links: [
      { module: "profil", label: "Profil", icon: UserRound },
      { module: "textes", label: "Textes du site", icon: Type },
      { module: "projets", label: "Projets", icon: FolderKanban },
      { module: "experiences", label: "Expériences", icon: BriefcaseBusiness },
      { module: "competences", label: "Compétences", icon: Layers3 },
      { module: "formations", label: "Formations", icon: GraduationCap },
      { module: "contenus", label: "Compléments", icon: FilePlus2 },
    ],
  },
  {
    title: "Gestion",
    links: [
      { module: "medias", label: "Médias", icon: Images },
      { module: "parametres", label: "Paramètres", icon: Settings },
    ],
  },
];

export function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Menu de l’administration" className="admin-nav">
      <Link to="/admin" activeOptions={{ exact: true, includeHash: true }} onClick={onNavigate}><LayoutDashboard size={18} aria-hidden="true" /> Tableau de bord</Link>
      <Link to="/admin/$module" params={{ module: "assistant" }} activeOptions={{ exact: true, includeHash: true }} onClick={onNavigate}><ChartNoAxesColumn size={18} aria-hidden="true" /> Assistant</Link>
      {groups.map((group) => (
        <div key={group.title} className="admin-nav-group">
          <span>{group.title}</span>
          {group.links.map(({ module, label, icon: Icon }) => (
            <Link key={module} to="/admin/$module" params={{ module }} activeOptions={{ exact: true, includeHash: true }} onClick={onNavigate}><Icon size={18} aria-hidden="true" /> {label}</Link>
          ))}
        </div>
      ))}
    </nav>
  );
}
