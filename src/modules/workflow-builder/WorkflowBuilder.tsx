import {
  Background,
  Controls,
  Handle,
  MarkerType,
  MiniMap,
  Panel,
  Position,
  ReactFlow,
  ReactFlowProvider,
  addEdge,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection,
  type Edge,
  type Node,
  type NodeTypes,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type DragEvent as ReactDragEvent,
} from "react";

const START_NODE_ID = "start-node";

type BuilderMode = "editor" | "simulator";
type NotificationChannel = "whatsapp" | "email" | "both" | "silent";
type WorkflowNodeKind =
  | "start"
  | "basic-data"
  | "pitch"
  | "metrics"
  | "legal-docs"
  | "interview";
type WorkflowFieldType =
  | "text"
  | "textarea"
  | "number"
  | "currency"
  | "url"
  | "file"
  | "schedule";
type SimulatorAnswer = string | boolean;

type WorkflowItem = {
  id: string;
  label: string;
  hint: string;
  required: boolean;
  fieldType: WorkflowFieldType;
  presetValue?: string;
};

type WorkflowNodeData = {
  kind: WorkflowNodeKind;
  title: string;
  description: string;
  notificationChannel: NotificationChannel;
  items: WorkflowItem[];
};

type WorkflowNode = Node<WorkflowNodeData>;

type WorkflowNodeDefinition = {
  kind: WorkflowNodeKind;
  label: string;
  shortLabel: string;
  icon: string;
  canvasColor: string;
  panelColor: string;
  allowedFieldTypes: WorkflowFieldType[];
  defaultTitle: string;
  defaultDescription: string;
  defaultItems: WorkflowItem[];
};

const NODE_DEFINITIONS: Record<WorkflowNodeKind, WorkflowNodeDefinition> = {
  start: {
    kind: "start",
    label: "Inicio de Flujo",
    shortLabel: "Inicio",
    icon: "IN",
    canvasColor: "border-slate-300 bg-slate-50",
    panelColor: "bg-slate-100 text-slate-700",
    allowedFieldTypes: [],
    defaultTitle: "Inicio del flujo",
    defaultDescription: "Da la bienvenida y marca el punto de partida del recorrido.",
    defaultItems: [],
  },
  "basic-data": {
    kind: "basic-data",
    label: "Datos Basicos",
    shortLabel: "Datos",
    icon: "DB",
    canvasColor: "border-sky-200 bg-sky-50",
    panelColor: "bg-sky-100 text-sky-700",
    allowedFieldTypes: ["text", "textarea", "url"],
    defaultTitle: "Datos basicos",
    defaultDescription: "Recoge los datos principales del postulante o empresa.",
    defaultItems: [
      {
        id: crypto.randomUUID(),
        label: "Nombre de la empresa",
        hint: "Ej. Flux Ventures",
        required: true,
        fieldType: "text",
      },
      {
        id: crypto.randomUUID(),
        label: "Industria",
        hint: "Fintech, SaaS, Salud, etc.",
        required: true,
        fieldType: "text",
      },
      {
        id: crypto.randomUUID(),
        label: "Sitio web",
        hint: "https://...",
        required: false,
        fieldType: "url",
      },
    ],
  },
  pitch: {
    kind: "pitch",
    label: "Pitch / Presentacion",
    shortLabel: "Pitch",
    icon: "PT",
    canvasColor: "border-fuchsia-200 bg-fuchsia-50",
    panelColor: "bg-fuchsia-100 text-fuchsia-700",
    allowedFieldTypes: ["url", "file", "textarea"],
    defaultTitle: "Pitch y presentacion",
    defaultDescription: "Pide el material de presentacion inicial del proyecto.",
    defaultItems: [
      {
        id: crypto.randomUUID(),
        label: "Video pitch",
        hint: "Pega un link de Loom o YouTube",
        required: true,
        fieldType: "url",
      },
      {
        id: crypto.randomUUID(),
        label: "Pitch deck",
        hint: "Sube el PDF de la presentacion",
        required: true,
        fieldType: "file",
      },
    ],
  },
  metrics: {
    kind: "metrics",
    label: "Metricas",
    shortLabel: "Metricas",
    icon: "MT",
    canvasColor: "border-emerald-200 bg-emerald-50",
    panelColor: "bg-emerald-100 text-emerald-700",
    allowedFieldTypes: ["number", "currency"],
    defaultTitle: "Metricas clave",
    defaultDescription: "Solicita los numeros mas relevantes para la evaluacion.",
    defaultItems: [
      {
        id: crypto.randomUUID(),
        label: "MRR",
        hint: "Ingreso mensual recurrente",
        required: true,
        fieldType: "currency",
      },
      {
        id: crypto.randomUUID(),
        label: "Burn rate",
        hint: "Gasto mensual estimado",
        required: true,
        fieldType: "currency",
      },
    ],
  },
  "legal-docs": {
    kind: "legal-docs",
    label: "Documentos Legales",
    shortLabel: "Legales",
    icon: "DL",
    canvasColor: "border-amber-200 bg-amber-50",
    panelColor: "bg-amber-100 text-amber-700",
    allowedFieldTypes: ["file"],
    defaultTitle: "Documentos legales",
    defaultDescription: "Solicita respaldos legales o financieros para el analisis.",
    defaultItems: [
      {
        id: crypto.randomUUID(),
        label: "Cap table",
        hint: "Sube el archivo actualizado",
        required: true,
        fieldType: "file",
      },
      {
        id: crypto.randomUUID(),
        label: "Balances",
        hint: "Sube el balance o estado financiero",
        required: true,
        fieldType: "file",
      },
    ],
  },
  interview: {
    kind: "interview",
    label: "Entrevista / Screening",
    shortLabel: "Screening",
    icon: "SC",
    canvasColor: "border-indigo-200 bg-indigo-50",
    panelColor: "bg-indigo-100 text-indigo-700",
    allowedFieldTypes: ["schedule", "url", "textarea"],
    defaultTitle: "Agenda una entrevista",
    defaultDescription: "Invita al cliente a coordinar una llamada o screening inicial.",
    defaultItems: [
      {
        id: crypto.randomUUID(),
        label: "Agendar llamada",
        hint: "El cliente debe entrar y reservar un horario",
        required: true,
        fieldType: "schedule",
        presetValue: "https://calendly.com",
      },
    ],
  },
};

const NOTIFICATION_OPTIONS: Array<{
  value: NotificationChannel;
  label: string;
}> = [
  { value: "whatsapp", label: "WhatsApp" },
  { value: "email", label: "Email" },
  { value: "both", label: "Ambos" },
  { value: "silent", label: "Silencioso" },
];

function getNotificationLabel(channel: NotificationChannel) {
  switch (channel) {
    case "whatsapp":
      return "WhatsApp";
    case "email":
      return "Email";
    case "both":
      return "Ambos";
    default:
      return "Sin aviso";
  }
}

function getFieldTypeLabel(fieldType: WorkflowFieldType) {
  switch (fieldType) {
    case "text":
      return "Texto corto";
    case "textarea":
      return "Texto largo";
    case "number":
      return "Numero";
    case "currency":
      return "Moneda";
    case "url":
      return "Link";
    case "file":
      return "Archivo";
    case "schedule":
      return "Agendamiento";
  }
}

function createNodeData(kind: WorkflowNodeKind): WorkflowNodeData {
  const definition = NODE_DEFINITIONS[kind];
  return {
    kind,
    title: definition.defaultTitle,
    description: definition.defaultDescription,
    notificationChannel: kind === "start" ? "silent" : "both",
    items: definition.defaultItems.map((item) => ({ ...item, id: crypto.randomUUID() })),
  };
}

function createWorkflowNode(kind: WorkflowNodeKind, position: { x: number; y: number }): WorkflowNode {
  return {
    id: kind === "start" ? START_NODE_ID : `node-${crypto.randomUUID()}`,
    type: "workflowNode",
    position,
    draggable: true,
    data: createNodeData(kind),
  };
}

function createDefaultWorkflow(): {
  nodes: WorkflowNode[];
  edges: Edge[];
} {
  const start = createWorkflowNode("start", { x: 80, y: 80 });
  const basic = createWorkflowNode("basic-data", { x: 400, y: 40 });
  const pitch = createWorkflowNode("pitch", { x: 760, y: 40 });
  const metrics = createWorkflowNode("metrics", { x: 760, y: 270 });
  const legal = createWorkflowNode("legal-docs", { x: 1100, y: 270 });
  const interview = createWorkflowNode("interview", { x: 1440, y: 270 });

  const edges: Edge[] = [
    {
      id: `edge-${start.id}-${basic.id}`,
      source: start.id,
      target: basic.id,
      type: "smoothstep",
      markerEnd: { type: MarkerType.ArrowClosed },
    },
    {
      id: `edge-${basic.id}-${pitch.id}`,
      source: basic.id,
      target: pitch.id,
      type: "smoothstep",
      markerEnd: { type: MarkerType.ArrowClosed },
    },
    {
      id: `edge-${pitch.id}-${metrics.id}`,
      source: pitch.id,
      target: metrics.id,
      type: "smoothstep",
      markerEnd: { type: MarkerType.ArrowClosed },
    },
    {
      id: `edge-${metrics.id}-${legal.id}`,
      source: metrics.id,
      target: legal.id,
      type: "smoothstep",
      markerEnd: { type: MarkerType.ArrowClosed },
    },
    {
      id: `edge-${legal.id}-${interview.id}`,
      source: legal.id,
      target: interview.id,
      type: "smoothstep",
      markerEnd: { type: MarkerType.ArrowClosed },
    },
  ];

  return {
    nodes: [start, basic, pitch, metrics, legal, interview],
    edges,
  };
}

function buildLinearRoute(nodes: WorkflowNode[], edges: Edge[]) {
  const route: WorkflowNode[] = [];
  const visited = new Set<string>();
  let hasCycle = false;
  let current = nodes.find((node) => node.id === START_NODE_ID);

  while (current) {
    const activeNode = current;

    if (visited.has(activeNode.id)) {
      hasCycle = true;
      break;
    }

    route.push(activeNode);
    visited.add(activeNode.id);

    const nextEdge = edges.find((edge) => edge.source === activeNode.id);
    if (!nextEdge) {
      break;
    }

    current = nodes.find((node) => node.id === nextEdge.target);
  }

  return { route, hasCycle };
}

function WorkflowCanvasNode({ data, selected }: NodeProps<WorkflowNode>) {
  const definition = NODE_DEFINITIONS[data.kind];
  const notification = getNotificationLabel(data.notificationChannel);
  const isStart = data.kind === "start";

  return (
    <div
      className={`min-w-[220px] rounded-lg border bg-white px-3 py-3 shadow-sm transition ${
        selected ? "border-[#5b8def] shadow-[0_0_0_3px_rgba(91,141,239,0.15)]" : "border-slate-200"
      }`}
    >
      {!isStart ? <Handle type="target" position={Position.Left} className="!h-3 !w-3 !border-0 !bg-slate-400" /> : null}

      <div className="flex items-start gap-3">
        <div className={`flex h-9 w-9 items-center justify-center rounded-md text-xs font-semibold ${definition.panelColor}`}>
          {definition.icon}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-400">
              {definition.shortLabel}
            </span>
            {!isStart ? (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                {notification}
              </span>
            ) : null}
          </div>
          <h3 className="mt-1 text-sm font-semibold text-slate-800">{data.title}</h3>
          <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-400">{data.description}</p>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span>{isStart ? "Sin requerimientos" : `${data.items.length} item(s)`}</span>
            <span>{isStart ? "Paso base" : "Doble clic para editar"}</span>
          </div>
        </div>
      </div>

      <Handle type="source" position={Position.Right} className="!h-3 !w-3 !border-0 !bg-[#5b8def]" />
    </div>
  );
}

type NodeConfigModalProps = {
  node: WorkflowNode;
  onClose: () => void;
  onSave: (nodeId: string, data: WorkflowNodeData) => void;
  onDelete: (nodeId: string) => void;
};

function NodeConfigModal({ node, onClose, onSave, onDelete }: NodeConfigModalProps) {
  const [draft, setDraft] = useState<WorkflowNodeData>(node.data);
  const definition = NODE_DEFINITIONS[draft.kind];
  const isStart = draft.kind === "start";

  useEffect(() => {
    setDraft(node.data);
  }, [node]);

  const updateItem = (itemId: string, updates: Partial<WorkflowItem>) => {
    setDraft((current) => ({
      ...current,
      items: current.items.map((item) => (item.id === itemId ? { ...item, ...updates } : item)),
    }));
  };

  const addItem = () => {
    const defaultFieldType = definition.allowedFieldTypes[0];
    if (!defaultFieldType) {
      return;
    }

    setDraft((current) => ({
      ...current,
      items: [
        ...current.items,
        {
          id: crypto.randomUUID(),
          label: "Nuevo requerimiento",
          hint: "",
          required: true,
          fieldType: defaultFieldType,
          presetValue: "",
        },
      ],
    }));
  };

  const removeItem = (itemId: string) => {
    setDraft((current) => ({
      ...current,
      items: current.items.filter((item) => item.id !== itemId),
    }));
  };

  const saveNode = () => {
    onSave(node.id, draft);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 px-4 py-8">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-[0_24px_70px_rgba(15,23,42,0.28)]">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
              Configurar caja
            </p>
            <h2 className="mt-1 text-lg font-semibold text-slate-800">{definition.label}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-500 hover:bg-slate-50"
          >
            Cerrar
          </button>
        </div>

        <div className="space-y-6 px-6 py-6">
          <section className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Titulo del paso</span>
              <input
                type="text"
                value={draft.title}
                onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
                className="w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#5b8def]"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Canal de notificacion</span>
              <div className="flex flex-wrap gap-2">
                {NOTIFICATION_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setDraft((current) => ({ ...current, notificationChannel: option.value }))}
                    className={`rounded-md border px-3 py-2 text-sm transition ${
                      draft.notificationChannel === option.value
                        ? "border-[#5b8def] bg-[#eef4ff] text-[#3f73d8]"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                    disabled={isStart}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </label>

            <label className="block md:col-span-2">
              <span className="mb-2 block text-sm font-medium text-slate-700">Descripcion o instruccion</span>
              <textarea
                value={draft.description}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                rows={3}
                className="w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#5b8def]"
              />
            </label>
          </section>

          {!isStart ? (
            <section>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">Requerimientos del paso</h3>
                  <p className="text-sm text-slate-400">
                    Define los campos, archivos o acciones que vera el cliente.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addItem}
                  className="rounded-md border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Agregar item
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {draft.items.length === 0 ? (
                  <div className="rounded-md border border-dashed border-slate-200 px-4 py-5 text-sm text-slate-400">
                    Este paso todavia no tiene requerimientos configurados.
                  </div>
                ) : null}

                {draft.items.map((item) => (
                  <div key={item.id} className="rounded-lg border border-slate-200 p-4">
                    <div className="grid gap-3 md:grid-cols-2">
                      <label className="block">
                        <span className="mb-2 block text-xs font-medium uppercase tracking-[0.16em] text-slate-400">
                          Nombre del item
                        </span>
                        <input
                          type="text"
                          value={item.label}
                          onChange={(event) => updateItem(item.id, { label: event.target.value })}
                          className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#5b8def]"
                        />
                      </label>

                      <label className="block">
                        <span className="mb-2 block text-xs font-medium uppercase tracking-[0.16em] text-slate-400">
                          Tipo
                        </span>
                        <select
                          value={item.fieldType}
                          onChange={(event) =>
                            updateItem(item.id, { fieldType: event.target.value as WorkflowFieldType })
                          }
                          className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#5b8def]"
                        >
                          {definition.allowedFieldTypes.map((fieldType) => (
                            <option key={fieldType} value={fieldType}>
                              {getFieldTypeLabel(fieldType)}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block md:col-span-2">
                        <span className="mb-2 block text-xs font-medium uppercase tracking-[0.16em] text-slate-400">
                          Ayuda o placeholder
                        </span>
                        <input
                          type="text"
                          value={item.hint}
                          onChange={(event) => updateItem(item.id, { hint: event.target.value })}
                          className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#5b8def]"
                        />
                      </label>

                      {item.fieldType === "schedule" ? (
                        <label className="block md:col-span-2">
                          <span className="mb-2 block text-xs font-medium uppercase tracking-[0.16em] text-slate-400">
                            Link de agendamiento
                          </span>
                          <input
                            type="url"
                            value={item.presetValue ?? ""}
                            onChange={(event) => updateItem(item.id, { presetValue: event.target.value })}
                            className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#5b8def]"
                          />
                        </label>
                      ) : null}
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <label className="flex items-center gap-2 text-sm text-slate-600">
                        <input
                          type="checkbox"
                          checked={item.required}
                          onChange={(event) => updateItem(item.id, { required: event.target.checked })}
                        />
                        Requerido
                      </label>

                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="text-sm font-medium text-rose-500 hover:text-rose-600"
                      >
                        Quitar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-6 py-4">
          <div>
            {!isStart ? (
              <button
                type="button"
                onClick={() => {
                  onDelete(node.id);
                  onClose();
                }}
                className="text-sm font-medium text-rose-500 hover:text-rose-600"
              >
                Eliminar caja
              </button>
            ) : (
              <span className="text-sm text-slate-400">La caja de inicio siempre debe existir.</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={saveNode}
              className="rounded-md bg-[#5b8def] px-4 py-2 text-sm font-medium text-white hover:bg-[#4a7de0]"
            >
              Guardar cambios
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

type WorkflowSimulatorProps = {
  route: WorkflowNode[];
  hasCycle: boolean;
};

function WorkflowSimulator({ route, hasCycle }: WorkflowSimulatorProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Record<string, SimulatorAnswer>>>({});
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    setStepIndex(0);
    setAnswers({});
    setFinished(false);
  }, [route.map((node) => node.id).join("|"), hasCycle]);

  const currentNode = route[stepIndex];

  const updateAnswer = (nodeId: string, itemId: string, value: SimulatorAnswer) => {
    setAnswers((current) => ({
      ...current,
      [nodeId]: {
        ...(current[nodeId] ?? {}),
        [itemId]: value,
      },
    }));
  };

  const canContinue = useMemo(() => {
    if (!currentNode) {
      return false;
    }

    if (currentNode.data.kind === "start") {
      return true;
    }

    const currentAnswers = answers[currentNode.id] ?? {};

    return currentNode.data.items.every((item) => {
      if (!item.required) {
        return true;
      }

      const value = currentAnswers[item.id];

      if (item.fieldType === "schedule") {
        return value === true;
      }

      if (typeof value === "string") {
        return value.trim().length > 0;
      }

      return false;
    });
  }, [answers, currentNode]);

  const goToNextStep = () => {
    if (!canContinue || !currentNode) {
      return;
    }

    if (stepIndex >= route.length - 1) {
      setFinished(true);
      return;
    }

    setStepIndex((current) => current + 1);
  };

  if (hasCycle) {
    return (
      <div className="flex min-h-[620px] items-center justify-center rounded-xl border border-amber-200 bg-amber-50 p-8">
        <div className="max-w-lg text-center">
          <h3 className="text-xl font-semibold text-amber-900">No se puede simular el flujo</h3>
          <p className="mt-3 text-sm leading-6 text-amber-700">
            Detecte un ciclo en las conexiones. Ajusta el recorrido en el editor para que cada paso
            tenga una salida clara hacia adelante.
          </p>
        </div>
      </div>
    );
  }

  if (route.length === 0 || !currentNode) {
    return (
      <div className="flex min-h-[620px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white p-8">
        <div className="max-w-lg text-center">
          <h3 className="text-xl font-semibold text-slate-800">Todavia no hay una ruta valida</h3>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            Conecta la caja de inicio con al menos un paso para poder ver la experiencia del cliente.
          </p>
        </div>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="flex min-h-[620px] items-center justify-center rounded-xl border border-slate-200 bg-white p-8">
        <div className="max-w-xl text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-2xl font-semibold text-emerald-700">
            OK
          </div>
          <h3 className="mt-5 text-2xl font-semibold text-slate-800">Flujo completado con exito</h3>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            El cliente ya recorrio todos los pasos configurados. Esta es la pantalla final de cierre
            cuando no existen mas cajas conectadas.
          </p>
          <button
            type="button"
            onClick={() => {
              setStepIndex(0);
              setFinished(false);
              setAnswers({});
            }}
            className="mt-6 rounded-md bg-[#5b8def] px-4 py-2 text-sm font-medium text-white hover:bg-[#4a7de0]"
          >
            Volver a probar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white">
      <div className="border-b border-slate-200 px-5 py-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
              Vista cliente
            </p>
            <h3 className="mt-1 text-lg font-semibold text-slate-800">{currentNode.data.title}</h3>
          </div>
          <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
            Paso {stepIndex + 1} de {route.length}
          </div>
        </div>
        <p className="mt-2 text-sm leading-6 text-slate-500">{currentNode.data.description}</p>
      </div>

      <div className="space-y-4 px-5 py-5">
        {currentNode.data.kind === "start" ? (
          <div className="rounded-lg bg-slate-50 px-4 py-5 text-sm leading-6 text-slate-500">
            Este paso inicial puede funcionar como portada o bienvenida del wizard antes de entrar a
            los requerimientos.
          </div>
        ) : null}

        {currentNode.data.items.map((item) => {
          const currentValue = answers[currentNode.id]?.[item.id];

          if (item.fieldType === "textarea") {
            return (
              <label key={item.id} className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">{item.label}</span>
                <textarea
                  rows={4}
                  value={typeof currentValue === "string" ? currentValue : ""}
                  placeholder={item.hint}
                  onChange={(event) => updateAnswer(currentNode.id, item.id, event.target.value)}
                  className="w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#5b8def]"
                />
              </label>
            );
          }

          if (item.fieldType === "file") {
            return (
              <label key={item.id} className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">{item.label}</span>
                <label className="flex cursor-pointer items-center justify-between rounded-md border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-500 hover:border-[#5b8def] hover:bg-white">
                  <span>{typeof currentValue === "string" && currentValue ? currentValue : item.hint || "Subir archivo"}</span>
                  <span className="rounded-md bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm">
                    Seleccionar
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) {
                        updateAnswer(currentNode.id, item.id, file.name);
                      }
                    }}
                  />
                </label>
              </label>
            );
          }

          if (item.fieldType === "schedule") {
            const scheduleLink = item.presetValue || "https://calendly.com";
            return (
              <div key={item.id} className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-4">
                <p className="text-sm font-medium text-slate-700">{item.label}</p>
                <p className="mt-1 text-sm leading-6 text-slate-500">{item.hint}</p>
                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <a
                    href={scheduleLink}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md bg-[#5b8def] px-4 py-2 text-sm font-medium text-white hover:bg-[#4a7de0]"
                  >
                    Abrir agenda
                  </a>
                  <label className="flex items-center gap-2 text-sm text-slate-600">
                    <input
                      type="checkbox"
                      checked={currentValue === true}
                      onChange={(event) => updateAnswer(currentNode.id, item.id, event.target.checked)}
                    />
                    Ya agende este paso
                  </label>
                </div>
              </div>
            );
          }

          return (
            <label key={item.id} className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">{item.label}</span>
              <div className="relative">
                {item.fieldType === "currency" ? (
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                    $
                  </span>
                ) : null}
                <input
                  type={item.fieldType === "number" || item.fieldType === "currency" ? "number" : item.fieldType === "url" ? "url" : "text"}
                  value={typeof currentValue === "string" ? currentValue : ""}
                  placeholder={item.hint}
                  onChange={(event) => updateAnswer(currentNode.id, item.id, event.target.value)}
                  className={`w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#5b8def] ${
                    item.fieldType === "currency" ? "pl-7" : ""
                  }`}
                />
              </div>
            </label>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-5 py-4">
        <p className="text-sm text-slate-400">
          {currentNode.data.kind === "start"
            ? "Este paso solo introduce el flujo."
            : "Completa los requerimientos para avanzar."}
        </p>
        <button
          type="button"
          onClick={goToNextStep}
          disabled={!canContinue}
          className="rounded-md bg-[#5b8def] px-4 py-2 text-sm font-medium text-white hover:bg-[#4a7de0] disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {stepIndex === 0 ? "Comenzar flujo" : stepIndex >= route.length - 1 ? "Finalizar" : "Siguiente paso"}
        </button>
      </div>
    </div>
  );
}

function WorkflowBuilderInner() {
  const defaultFlow = useMemo(() => createDefaultWorkflow(), []);
  const [mode, setMode] = useState<BuilderMode>("editor");
  const [nodes, setNodes, onNodesChange] = useNodesState<WorkflowNode>(defaultFlow.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(defaultFlow.edges);
  const [modalNodeId, setModalNodeId] = useState<string | null>(null);
  const { screenToFlowPosition, fitView } = useReactFlow();

  const routeState = useMemo(() => buildLinearRoute(nodes, edges), [nodes, edges]);
  const selectedNode = useMemo(
    () => nodes.find((node) => node.id === modalNodeId) ?? null,
    [modalNodeId, nodes],
  );

  const validationMessages = useMemo(() => {
    const messages: string[] = [];

    if (!edges.some((edge) => edge.source === START_NODE_ID)) {
      messages.push("Conecta la caja de inicio con el primer paso del flujo.");
    }

    if (routeState.hasCycle) {
      messages.push("Existe un ciclo en las conexiones. El recorrido del wizard debe avanzar sin volver atras.");
    }

    const disconnectedSteps = nodes.filter(
      (node) =>
        node.id !== START_NODE_ID &&
        !edges.some((edge) => edge.source === node.id || edge.target === node.id),
    );

    if (disconnectedSteps.length > 0) {
      messages.push(`Hay ${disconnectedSteps.length} caja(s) sin conexion activa.`);
    }

    return messages;
  }, [edges, nodes, routeState.hasCycle]);

  const nodeTypes = useMemo<NodeTypes>(
    () => ({
      workflowNode: WorkflowCanvasNode,
    }),
    [],
  );

  useEffect(() => {
    window.requestAnimationFrame(() => {
      fitView({ padding: 0.18, duration: 300 });
    });
  }, [fitView]);

  const onConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target || connection.source === connection.target) {
        return;
      }

      setEdges((currentEdges) => {
        const filteredEdges = currentEdges.filter(
          (edge) => edge.source !== connection.source && edge.target !== connection.target,
        );

        return addEdge(
          {
            ...connection,
            type: "smoothstep",
            markerEnd: { type: MarkerType.ArrowClosed },
          },
          filteredEdges,
        );
      });
    },
    [setEdges],
  );

  const onNodeDoubleClick = useCallback((_: unknown, node: WorkflowNode) => {
    setModalNodeId(node.id);
  }, []);

  const onDragStart = (
    event: ReactDragEvent<HTMLButtonElement>,
    kind: WorkflowNodeKind,
  ) => {
    event.dataTransfer.setData("application/workflow-node-kind", kind);
    event.dataTransfer.effectAllowed = "move";
  };

  const onDrop = useCallback(
    (event: ReactDragEvent<HTMLDivElement>) => {
      event.preventDefault();
      const kind = event.dataTransfer.getData("application/workflow-node-kind") as WorkflowNodeKind;

      if (!kind || kind === "start") {
        return;
      }

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      setNodes((currentNodes) => [...currentNodes, createWorkflowNode(kind, position)]);
    },
    [screenToFlowPosition, setNodes],
  );

  const onDragOver = (event: ReactDragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  };

  const updateNodeConfig = (nodeId: string, data: WorkflowNodeData) => {
    setNodes((currentNodes) =>
      currentNodes.map((node) => (node.id === nodeId ? { ...node, data } : node)),
    );
  };

  const deleteNode = (nodeId: string) => {
    if (nodeId === START_NODE_ID) {
      return;
    }

    setNodes((currentNodes) => currentNodes.filter((node) => node.id !== nodeId));
    setEdges((currentEdges) =>
      currentEdges.filter((edge) => edge.source !== nodeId && edge.target !== nodeId),
    );
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-4 border-b border-slate-200 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
              Dealflow workflow builder
            </p>
            <h2 className="mt-1 text-xl font-semibold text-slate-800">
              Orquestador visual de flujos
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Diseña el recorrido paso a paso en el editor y pruebalo en el simulador.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-md bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setMode("editor")}
                className={`rounded-md px-3 py-2 text-sm font-medium ${
                  mode === "editor" ? "bg-white text-slate-700 shadow-sm" : "text-slate-500"
                }`}
              >
                Editor visual
              </button>
              <button
                type="button"
                onClick={() => setMode("simulator")}
                className={`rounded-md px-3 py-2 text-sm font-medium ${
                  mode === "simulator" ? "bg-white text-slate-700 shadow-sm" : "text-slate-500"
                }`}
              >
                Simulador cliente
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                const nextFlow = createDefaultWorkflow();
                setNodes(nextFlow.nodes);
                setEdges(nextFlow.edges);
              }}
              className="rounded-md border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Restaurar demo
            </button>
          </div>
        </div>

        {mode === "editor" ? (
          <div className="grid gap-4 p-4 xl:grid-cols-[260px_minmax(0,1fr)_300px]">
            <aside className="space-y-4">
              <section className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <h3 className="text-sm font-semibold text-slate-800">Tipos de cajas</h3>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Arrastra una caja al canvas para agregarla al flujo.
                </p>

                <div className="mt-4 space-y-2">
                  {Object.values(NODE_DEFINITIONS)
                    .filter((definition) => definition.kind !== "start")
                    .map((definition) => (
                      <button
                        key={definition.kind}
                        type="button"
                        draggable
                        onDragStart={(event) => onDragStart(event, definition.kind)}
                        className="flex w-full items-start gap-3 rounded-lg border border-slate-200 bg-white px-3 py-3 text-left transition hover:border-[#5b8def] hover:bg-[#f8fbff]"
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-xs font-semibold ${definition.panelColor}`}
                        >
                          {definition.icon}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-medium text-slate-700">
                            {definition.label}
                          </span>
                          <span className="mt-1 block text-xs leading-5 text-slate-400">
                            {definition.defaultDescription}
                          </span>
                        </span>
                      </button>
                    ))}
                </div>
              </section>

              <section className="rounded-lg border border-slate-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-slate-800">Reglas del recorrido</h3>
                <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-500">
                  <li>La caja de inicio siempre existe y no se puede borrar.</li>
                  <li>Cada caja tiene una sola salida y una sola entrada para mantener el wizard lineal.</li>
                  <li>Doble clic sobre una caja para abrir su modal de configuracion.</li>
                </ul>
              </section>
            </aside>

            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
              <div className="h-[720px]" onDragOver={onDragOver} onDrop={onDrop}>
                <ReactFlow
                  nodes={nodes}
                  edges={edges}
                  onNodesChange={onNodesChange}
                  onEdgesChange={onEdgesChange}
                  onConnect={onConnect}
                  onNodeDoubleClick={onNodeDoubleClick}
                  fitView
                  nodeTypes={nodeTypes}
                  minZoom={0.3}
                  maxZoom={1.4}
                  defaultEdgeOptions={{
                    type: "smoothstep",
                    markerEnd: { type: MarkerType.ArrowClosed },
                  }}
                  proOptions={{ hideAttribution: true }}
                >
                  <Background gap={18} size={1} color="#e2e8f0" />
                  <Controls showInteractive={false} />
                  <MiniMap
                    pannable
                    zoomable
                    nodeColor={(node) =>
                      node.id === START_NODE_ID ? "#94a3b8" : "#5b8def"
                    }
                  />
                  <Panel position="top-right">
                    <div className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-500 shadow-sm">
                      Arrastra cajas al lienzo y conecta sus salidas.
                    </div>
                  </Panel>
                </ReactFlow>
              </div>
            </div>

            <aside className="space-y-4">
              <section className="rounded-lg border border-slate-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-slate-800">Resumen del flujo</h3>
                <dl className="mt-3 space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-slate-400">Cajas totales</dt>
                    <dd className="font-medium text-slate-700">{nodes.length}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-slate-400">Conexiones</dt>
                    <dd className="font-medium text-slate-700">{edges.length}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-slate-400">Ruta detectada</dt>
                    <dd className="font-medium text-slate-700">{routeState.route.length} paso(s)</dd>
                  </div>
                </dl>
              </section>

              <section className="rounded-lg border border-slate-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-slate-800">Chequeo rapido</h3>
                {validationMessages.length === 0 ? (
                  <div className="mt-3 rounded-md bg-emerald-50 px-3 py-3 text-sm text-emerald-700">
                    El flujo base esta listo para probarse en el simulador.
                  </div>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {validationMessages.map((message) => (
                      <li
                        key={message}
                        className="rounded-md bg-amber-50 px-3 py-3 text-sm leading-6 text-amber-700"
                      >
                        {message}
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="rounded-lg border border-slate-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-slate-800">Ruta actual</h3>
                <ol className="mt-3 space-y-2">
                  {routeState.route.map((node, index) => (
                    <li key={node.id} className="rounded-md bg-slate-50 px-3 py-2">
                      <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
                        Paso {index + 1}
                      </p>
                      <p className="mt-1 text-sm font-medium text-slate-700">{node.data.title}</p>
                    </li>
                  ))}
                </ol>
              </section>
            </aside>
          </div>
        ) : (
          <div className="p-4">
            <WorkflowSimulator route={routeState.route} hasCycle={routeState.hasCycle} />
          </div>
        )}
      </div>

      {selectedNode ? (
        <NodeConfigModal
          node={selectedNode}
          onClose={() => setModalNodeId(null)}
          onSave={updateNodeConfig}
          onDelete={deleteNode}
        />
      ) : null}
    </div>
  );
}

export function WorkflowBuilder() {
  return (
    <ReactFlowProvider>
      <WorkflowBuilderInner />
    </ReactFlowProvider>
  );
}
