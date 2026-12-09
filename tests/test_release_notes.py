from __future__ import annotations

import json
import subprocess
from pathlib import Path

from picgen import __version__

ROOT_DIR = Path(__file__).resolve().parents[1]


def test_last_seen_version_preference_patch_and_put_isolation(make_client, settings_factory) -> None:
    settings = settings_factory(auth_enabled=True, self_registration_enabled=True)
    client, _, _ = make_client(settings=settings)

    # Unauthenticated access rejected
    anon = client.patch("/api/preferences/last-seen-version", json={"version": "0.1.86"})
    assert anon.status_code == 401

    # Register two distinct users
    reg_a = client.post("/api/auth/register", json={"username": "alice_rn", "password": "Password123!"})
    assert reg_a.status_code == 200

    # Config exposes current app_version
    cfg = client.get("/api/config").json()
    assert cfg["app_version"] == __version__

    # Initial last_seen_version is empty string
    init_prefs = client.get("/api/preferences").json()["preferences"]
    assert init_prefs["last_seen_version"] == ""

    # Invalid version format rejected cleanly
    bad = client.patch("/api/preferences/last-seen-version", json={"version": "invalid-ver"})
    assert bad.status_code in (400, 422)

    # Narrow PATCH normalizes leading 'v' and persists
    patched = client.patch("/api/preferences/last-seen-version", json={"version": "v0.1.85"})
    assert patched.status_code == 200
    assert patched.json()["preferences"]["last_seen_version"] == "0.1.85"

    # Full PUT /api/preferences omitting last_seen_version MUST NOT wipe last_seen_version
    put_resp = client.put(
        "/api/preferences",
        json={
            "default_model": "gpt-image-2.6-sunburst",
            "default_responses_model": "gpt-6-astra",
            "default_size": "1088x2240",
            "default_quality": "high",
            "default_output_format": "png",
            "default_image_transport": "auto",
            "logo_overlay_enabled": True,
            "auto_copyright_check_enabled": True,
        },
    )
    assert put_resp.status_code == 200
    assert put_resp.json()["preferences"]["last_seen_version"] == "0.1.85"
    assert client.get("/api/preferences").json()["preferences"]["last_seen_version"] == "0.1.85"

    # User B has independent empty last_seen_version
    client.post("/api/auth/logout")
    reg_b = client.post("/api/auth/register", json={"username": "bob_rn", "password": "Password123!"})
    assert reg_b.status_code == 200
    assert client.get("/api/preferences").json()["preferences"]["last_seen_version"] == ""


def test_release_notes_mjs_semver_and_plan_rules_via_node() -> None:
    script = """
import * as m from './static/release-notes.mjs';

// 1. Numeric semver comparison (0.1.86 > 0.1.9)
const cmpNumeric = m.compareSemver('0.1.86', '0.1.9');
const cmpEqual = m.compareSemver('v0.1.86', '0.1.86');

// 2. Brand-new zero-history user on first login -> silent init, NO popup
const planNewUser = m.resolveUnreadReleasePlan({
  currentVersion: '0.1.86',
  serverLastSeen: '',
  localLastSeen: '',
  isFirstRunNewUser: true,
});

// 3. Existing veteran user with no recorded last_seen_version yet -> consolidated top-3 notable card
const planLegacyVeteran = m.resolveUnreadReleasePlan({
  currentVersion: m.CURRENT_CLIENT_VERSION,
  serverLastSeen: '',
  localLastSeen: '',
  isFirstRunNewUser: false,
});

// 4. Existing user upgrading 0.1.85 -> 0.1.86 -> shows ONLY 0.1.86
const planSingleStep = m.resolveUnreadReleasePlan({
  currentVersion: '0.1.86',
  serverLastSeen: '0.1.85',
  localLastSeen: '0.1.84',
  isFirstRunNewUser: false,
});

// 5. Existing user on second device (server already has 0.1.86, localStorage empty) -> NO popup
const planSecondDevice = m.resolveUnreadReleasePlan({
  currentVersion: '0.1.86',
  serverLastSeen: '0.1.86',
  localLastSeen: '',
  isFirstRunNewUser: false,
});

// 6. Silent maintenance patch (notable: false) -> NO popup, marks read silently
const customCatalog = [
  { version: '9.9.9', date: '2026-12-30', notable: false, title: '底层安全小修', highlights: [] },
  ...m.RELEASE_NOTES,
];
const planSilentPatch = m.resolveUnreadReleasePlan({
  currentVersion: '9.9.9',
  serverLastSeen: m.CURRENT_CLIENT_VERSION,
  localLastSeen: m.CURRENT_CLIENT_VERSION,
  isFirstRunNewUser: false,
  catalog: customCatalog,
});
const expectedLegacyNotableCount = Math.min(
  3,
  m.RELEASE_NOTES.filter(
    (x) => x.notable && m.compareSemver(x.version, m.LEGACY_EXISTING_USER_BASELINE) > 0,
  ).length,
);

// 7. Stale open-tab server version detector
const newerTrue = m.detectNewerServerVersion({ clientVersion: '0.1.86', serverVersion: '0.1.87' });
const newerSame = m.detectNewerServerVersion({ clientVersion: '0.1.86', serverVersion: '0.1.86' });
const newerOlder = m.detectNewerServerVersion({ clientVersion: '0.1.86', serverVersion: '0.1.85' });

console.log(JSON.stringify({
  clientVer: m.CURRENT_CLIENT_VERSION,
  cmpNumeric,
  cmpEqual,
  planNewUser,
  legacyCount: planLegacyVeteran.missedNotable.length,
  expectedLegacyNotableCount,
  legacyShouldOpen: planLegacyVeteran.shouldAutoOpen,
  singleVersions: planSingleStep.missedNotable.map((x) => x.version),
  secondDeviceOpen: planSecondDevice.shouldAutoOpen,
  silentOpen: planSilentPatch.shouldAutoOpen,
  silentMark: planSilentPatch.markSilentlyAs,
  newerTrue,
  newerSame,
  newerOlder,
}));
"""
    proc = subprocess.run(
        ["node", "--input-type=module", "-e", script],
        cwd=ROOT_DIR,
        check=True,
        capture_output=True,
        text=True,
    )
    res = json.loads(proc.stdout.strip())
    assert res["clientVer"] == __version__
    assert res["cmpNumeric"] == 1
    assert res["cmpEqual"] == 0

    assert res["planNewUser"]["shouldAutoOpen"] is False
    assert res["planNewUser"]["markSilentlyAs"] == "0.1.86"

    assert res["legacyShouldOpen"] is True
    assert res["legacyCount"] == res["expectedLegacyNotableCount"]
    assert res["legacyCount"] == 3

    assert res["singleVersions"] == ["0.1.86"]
    assert res["secondDeviceOpen"] is False

    assert res["silentOpen"] is False
    assert res["silentMark"] == "9.9.9"

    assert res["newerTrue"] is True
    assert res["newerSame"] is False
    assert res["newerOlder"] is False
