import { useEffect, useState } from "react";
import { THEMES, type ThemeKey } from "../data/themes";

type SettingsScreenProps = {
  userName: string;
  accentColor: string;
  pinEnabled: boolean;
  themeKey: ThemeKey;
  onChangeTheme: (theme: ThemeKey) => void;
  onBack: () => void;
  onSaveName: (name: string) => void;
  onResetPin: () => void;
};

export default function SettingsScreen({
  userName,
  pinEnabled,
  themeKey,
  onChangeTheme,
  onBack,
  onSaveName,
  onResetPin,
}: SettingsScreenProps) {
  const [editName, setEditName] = useState(userName);

  useEffect(() => {
    setEditName(userName);
  }, [userName]);

  return (
    <div className="max-w">
      <button className="btn btn-ghost" onClick={onBack}>
        ← Zurück
      </button>

      <div className="card" style={{ marginTop: 16 }}>
        <h2>Einstellungen</h2>

        <div style={{ marginTop: 18 }}>
          <label style={{ display: "block", marginBottom: 8, fontWeight: 700 }}>
            Dein Name
          </label>
          <input
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            placeholder="Kein Name"
            maxLength={24}
          />
        </div>

        <div style={{ display: "flex", gap: 12, marginTop: 16, flexWrap: "wrap" }}>
          <button className="btn btn-primary" onClick={() => onSaveName(editName.trim())}>
            Speichern
          </button>

          <button className="btn btn-secondary" onClick={() => onSaveName("")}>
            Namen entfernen
          </button>
        </div>

        <hr
          style={{
            margin: "24px 0",
            border: 0,
            borderTop: "1px solid #e5e7eb",
          }}
        />

        <div style={{ marginTop: 20 }}>
          <div style={{ fontWeight: 700, marginBottom: 10 }}>
            Aussehen
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {Object.values(THEMES).map((t) => (
              <button
                key={t.key}
                className="tool-chip"
                style={{
                  borderColor: themeKey === t.key ? t.accent : undefined,
                  color: themeKey === t.key ? t.accent : undefined,
                }}
                onClick={() => onChangeTheme(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <hr
          style={{
            margin: "24px 0",
            border: 0,
            borderTop: "1px solid #e5e7eb",
          }}
        />

        <div>
          <div style={{ marginBottom: 8, fontWeight: 700 }}>
            PIN-Schutz: {pinEnabled ? "aktiv" : "nicht aktiv"}
          </div>

          <button
            className="btn btn-secondary"
            onClick={onResetPin}
            style={{ borderColor: "#dc2626", color: "#dc2626" }}
          >
            PIN und Profil zurücksetzen
          </button>
        </div>
      </div>
    </div>
  );
}