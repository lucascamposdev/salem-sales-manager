import { useEffect, useState } from "react"
import { toast } from "sonner"
import { FiArrowLeft } from "react-icons/fi"
import { FaWhatsapp } from "react-icons/fa"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { WhatsappTemplatesDialog } from "@/components/executions/whatsapp-templates-dialog"

export interface ExecutionSettingsViewProps {
  onBack: () => void
}

export function ExecutionSettingsView({
  onBack
}: ExecutionSettingsViewProps): React.JSX.Element {
  const [defaultLeadCount, setDefaultLeadCount] = useState(25)
  const [autoStartCalls, setAutoStartCalls] = useState(false)
  const [templatesDialogOpen, setTemplatesDialogOpen] = useState(false)
  const [whatsappToken, setWhatsappToken] = useState("")
  const [whatsappInstanceId, setWhatsappInstanceId] = useState("")
  const [whatsappAlwaysSendMessage, setWhatsappAlwaysSendMessage] =
    useState(true)
  const [testingConnection, setTestingConnection] = useState(false)

  useEffect(() => {
    window.api.settings
      .get()
      .then((settings) => {
        setDefaultLeadCount(settings.defaultLeadCount)
        setAutoStartCalls(settings.autoStartCalls)
        setWhatsappToken(settings.whatsappToken)
        setWhatsappInstanceId(settings.whatsappInstanceId)
        setWhatsappAlwaysSendMessage(settings.whatsappAlwaysSendMessage)
      })
      .catch((error: unknown) => {
        toast.error(
          error instanceof Error
            ? error.message
            : "Erro ao carregar as configurações."
        )
      })
  }, [])

  async function saveSettings(
    patch: Partial<{
      defaultLeadCount: number
      autoStartCalls: boolean
      whatsappToken: string
      whatsappInstanceId: string
      whatsappAlwaysSendMessage: boolean
    }>
  ): Promise<void> {
    const next = {
      defaultLeadCount,
      autoStartCalls,
      whatsappToken,
      whatsappInstanceId,
      whatsappAlwaysSendMessage,
      ...patch
    }
    try {
      await window.api.settings.update(next)
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Erro ao salvar as configurações."
      )
    }
  }

  function handleAutoStartCallsChange(checked: boolean): void {
    setAutoStartCalls(checked)
    void saveSettings({ autoStartCalls: checked })
  }

  function handleAlwaysSendMessageChange(checked: boolean): void {
    setWhatsappAlwaysSendMessage(checked)
    void saveSettings({ whatsappAlwaysSendMessage: checked })
  }

  function handleTestWhatsappConnection(): void {
    setTestingConnection(true)
    window.api.whatsapp
      .testConnection({ token: whatsappToken, instanceId: whatsappInstanceId })
      .then((result) => {
        if (result.connected) {
          toast.success("Conexão com o WhatsApp confirmada.")
        } else {
          toast.error(
            "Token válido, mas a instância do WhatsApp não está conectada."
          )
        }
      })
      .catch(() => {
        toast.error("Token ou Instance ID inválido.")
      })
      .finally(() => setTestingConnection(false))
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="flex items-center gap-2 border-b border-border p-3">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <FiArrowLeft className="size-4" />
        </Button>
        <span className="font-pixel text-3xl text-foreground">
          Configurações de Execução
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-10 overflow-y-auto p-6">
        <div className="flex flex-col gap-3">
          <h2>Fila</h2>
          <hr />
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">
              Selecionar Leads Automáticamente
            </span>
            <Input
              type="number"
              min={0}
              value={defaultLeadCount}
              onChange={(event) =>
                setDefaultLeadCount(Number(event.target.value) || 0)
              }
              onBlur={() => void saveSettings({ defaultLeadCount })}
              className="w-32"
            />
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <h2>Execução de Lead</h2>
          <hr />
          <div className="flex items-center justify-between gap-4 rounded-md border border-border p-3">
            <span className="text-sm text-foreground">
              Iniciar Ligações Automaticamente
            </span>
            <Switch
              checked={autoStartCalls}
              onCheckedChange={handleAutoStartCallsChange}
            />
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <h2>Whatsapp</h2>
          <hr />

          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">
                  ID da Instância
                </span>
                <Input
                  value={whatsappInstanceId}
                  onChange={(event) =>
                    setWhatsappInstanceId(event.target.value)
                  }
                  onBlur={() => void saveSettings({ whatsappInstanceId })}
                  className="w-72"
                />
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">
                  Token da Instância
                </span>
                <Input
                  type="password"
                  value={whatsappToken}
                  onChange={(event) => setWhatsappToken(event.target.value)}
                  onBlur={() => void saveSettings({ whatsappToken })}
                  className="w-72"
                />
              </div>

              <div className="flex flex-col gap-1 w-full">
                <span className="text-xs text-muted-foreground">
                  Testar Conexão
                </span>
                <Button
                  size="sm"
                  disabled={
                    whatsappToken.trim().length === 0 ||
                    whatsappInstanceId.trim().length === 0 ||
                    testingConnection
                  }
                  onClick={handleTestWhatsappConnection}
                >
                  Conectar
                </Button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-md border border-border p-3">
            <span className="text-sm text-foreground">
              Sempre enviar mensagem
            </span>
            <Switch
              checked={whatsappAlwaysSendMessage}
              onCheckedChange={handleAlwaysSendMessageChange}
            />
          </div>

          <Button
            variant="outline"
            className="w-fit ms-auto"
            onClick={() => setTemplatesDialogOpen(true)}
          >
            <FaWhatsapp className="size-4" />
            Templates Whatsapp
          </Button>
        </div>
      </div>

      <WhatsappTemplatesDialog
        open={templatesDialogOpen}
        onOpenChange={setTemplatesDialogOpen}
      />
    </div>
  )
}
