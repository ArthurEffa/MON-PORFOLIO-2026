import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { MediaItem } from "@/lib/portfolio-content";

// A logo is an image imported in Médias. Without a choice, the site keeps the one it already has for that name.
export function LogoField({ value, media, onChange }: { value: string | undefined; media: MediaItem[]; onChange: (url: string | undefined) => void }) {
  const images = media.filter((item) => item.published);
  return (
    <div className="admin-field">
      <span>Logo</span>
      <Select value={value ?? "none"} onValueChange={(url) => onChange(url === "none" ? undefined : url)}>
        <SelectTrigger aria-label="Logo"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="none">Logo actuel du site</SelectItem>
          {images.map((item) => <SelectItem key={item.id} value={item.url}>{item.caption.fr || item.alt.fr || item.id}</SelectItem>)}
        </SelectContent>
      </Select>
      <small>Pour un nouveau logo, importez l’image dans Médias et publiez-la.</small>
    </div>
  );
}
