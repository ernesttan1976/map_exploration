interface ZoneEditorProps {
  onEditGeofence: () => void;
  onEditProtected: () => void;
  onSave: () => void;
  onCancel: () => void;
  isEditingGeofence: boolean;
  isEditingProtected: boolean;
}

export function ZoneEditor({
  onEditGeofence,
  onEditProtected,
  onSave,
  onCancel,
  isEditingGeofence,
  isEditingProtected,
}: ZoneEditorProps) {
  const isEditing = isEditingGeofence || isEditingProtected;

  return (
    <div className="bg-white p-4 rounded shadow-lg space-y-2">
      <h3 className="text-sm font-semibold">Zone Editing</h3>
      {!isEditing ? (
        <div className="flex gap-2">
          <button
            onClick={onEditGeofence}
            className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Edit Geofence
          </button>
          <button
            onClick={onEditProtected}
            className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Edit Protected Area
          </button>
        </div>
      ) : (
        <div className="flex gap-2">
          <button
            onClick={onSave}
            className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600"
          >
            Save
          </button>
          <button
            onClick={onCancel}
            className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600"
          >
            Cancel
          </button>
        </div>
      )}
      {isEditing && (
        <p className="text-xs text-gray-600">
          {isEditingGeofence
            ? 'Editing geofence - drag vertices to reshape'
            : 'Editing protected area - drag vertices to reshape'}
        </p>
      )}
    </div>
  );
}
