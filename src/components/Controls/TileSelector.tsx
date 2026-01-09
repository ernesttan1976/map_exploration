interface TileProvider {
  id: string;
  name: string;
  url?: string;
}

interface TileSelectorProps {
  providers: TileProvider[];
  selected: string;
  onSelect: (id: string) => void;
}

export function TileSelector({
  providers,
  selected,
  onSelect,
}: TileSelectorProps) {
  return (
    <div className="bg-white p-4 rounded shadow-lg">
      <h3 className="text-sm font-semibold mb-2">Tile Provider</h3>
      <select
        value={selected}
        onChange={(e) => onSelect(e.target.value)}
        className="w-full p-2 border rounded"
      >
        {providers.map((provider) => (
          <option key={provider.id} value={provider.id}>
            {provider.name}
          </option>
        ))}
      </select>
    </div>
  );
}
