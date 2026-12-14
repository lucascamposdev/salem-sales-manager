import { randomUUID } from "node:crypto";
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CONFIRMATION_SCRIPT = `
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
[System.Windows.Forms.Application]::EnableVisualStyles()

$form = New-Object System.Windows.Forms.Form
$form.Text = "CRM"
$form.TopMost = $true
$form.StartPosition = "Manual"
$form.FormBorderStyle = "FixedDialog"
$form.ClientSize = New-Object System.Drawing.Size(300, 140)
$screen = [System.Windows.Forms.Screen]::PrimaryScreen.WorkingArea
$form.Location = New-Object System.Drawing.Point(($screen.Width - 320), 20)

$label = New-Object System.Windows.Forms.Label
$label.Text = "Aguardando autenticação..."
$label.Location = New-Object System.Drawing.Point(10, 15)
$label.Size = New-Object System.Drawing.Size(280, 40)
$label.Font = New-Object System.Drawing.Font("Segoe UI", 10)
$form.Controls.Add($label)

$button = New-Object System.Windows.Forms.Button
$button.Text = "Realizei Login"
$button.Location = New-Object System.Drawing.Point(80, 80)
$button.Size = New-Object System.Drawing.Size(140, 40)
$button.Add_Click({ $form.Close() })
$form.Controls.Add($button)

$form.Add_Shown({ $form.Activate() })
[System.Windows.Forms.Application]::Run($form)
`;

async function showConfirmationWindowOnce(): Promise<void> {
  const scriptDir = mkdtempSync(join(tmpdir(), "crm-login-confirm-"));
  const scriptPath = join(scriptDir, `${randomUUID()}.ps1`);
  writeFileSync(scriptPath, CONFIRMATION_SCRIPT, "utf8");

  try {
    await new Promise<void>((resolve, reject) => {
      const child = spawn("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", scriptPath]);

      child.on("error", reject);
      child.on("exit", (code) => {
        if (code === 0) {
          resolve();
        } else {
          reject(new Error(`Janela de confirmação de login encerrada com código ${String(code)}`));
        }
      });
    });
  } finally {
    rmSync(scriptDir, { recursive: true, force: true });
  }
}

export async function waitForManualLoginConfirmation(checkSuccess: () => boolean): Promise<void> {
  for (;;) {
    await showConfirmationWindowOnce();
    if (checkSuccess()) {
      return;
    }
  }
}
