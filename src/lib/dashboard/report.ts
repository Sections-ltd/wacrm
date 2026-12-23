import type { ActivityItem } from "./types";
import type { DashboardOverview } from "./overview";

export interface DashboardReportInput {
  overview: DashboardOverview;
  activity: ActivityItem[] | null;
  currency: string;
}

export interface ReportFile {
  name: string;
  content: string;
}

const encoder = new TextEncoder();

function csvCell(value: string | number | boolean | null | undefined): string {
  if (value == null) return "";
  const text = String(value);
  if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function toCsv(rows: Array<Array<string | number | boolean | null | undefined>>): string {
  // BOM so Excel opens UTF-8 names and accents correctly.
  return `\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\n")}\n`;
}

function readRate(read: number, delivered: number): number | null {
  if (!delivered) return null;
  return Math.round((read / delivered) * 1000) / 10;
}

export function dashboardReportFiles(input: DashboardReportInput): ReportFile[] {
  const { overview, activity, currency } = input;
  const { attention, replies, volume, kpis, pipeline, campaigns, setup } = overview;

  const summary = toCsv([
    [
      "generated_at",
      "time_zone",
      "range_days",
      "unit",
      "period_start",
      "previous_start",
      "previous_end",
      "currency",
      "reply_target_minutes",
      "waiting",
      "oldest_waiting_since",
      "waiting_over_target",
      "unassigned",
      "windows_closing",
      "failed_last_24h",
      "median_first_reply_minutes",
      "median_first_reply_previous_minutes",
      "new_conversations",
      "new_conversations_previous",
      "resolved",
      "resolved_previous",
      "deals_won",
      "deals_won_previous",
      "deals_won_value",
      "broadcast_delivered",
      "broadcast_read",
      "broadcast_delivered_previous",
      "broadcast_read_previous",
      "broadcast_read_rate_percent",
      "ai_replies",
      "ai_median_minutes",
      "whatsapp_connected",
      "has_contacts",
      "has_approved_template",
      "member_count",
      "has_conversations",
      "activity_included",
    ],
    [
      overview.generatedAt,
      overview.timeZone,
      overview.days,
      overview.unit,
      overview.periodStart,
      overview.previousStart,
      overview.previousEnd,
      currency,
      overview.replyTargetMinutes,
      attention.waiting,
      attention.oldestWaitingSince,
      attention.waitingOverTarget,
      attention.unassigned,
      attention.windowsClosing,
      attention.failed,
      replies.medianHuman,
      replies.medianHumanPrevious,
      kpis.newConversations,
      kpis.newConversationsPrevious,
      kpis.resolved,
      kpis.resolvedPrevious,
      kpis.dealsWon,
      kpis.dealsWonPrevious,
      kpis.dealsWonValue,
      kpis.broadcastDelivered,
      kpis.broadcastRead,
      kpis.broadcastDeliveredPrevious,
      kpis.broadcastReadPrevious,
      readRate(kpis.broadcastRead, kpis.broadcastDelivered),
      replies.ai.replies,
      replies.ai.medianMinutes,
      setup.whatsappConnected,
      setup.hasContacts,
      setup.hasApprovedTemplate,
      setup.memberCount,
      setup.hasConversations,
      activity != null,
    ],
  ]);

  const volumeCsv = toCsv([
    ["bucket", "incoming", "outgoing", "new_conversations", "resolved", "deals_won"],
    ...volume.series.map((point) => [
      point.t,
      point.incoming,
      point.outgoing,
      point.newConversations,
      point.resolved,
      point.dealsWon,
    ]),
  ]);

  const hourly = toCsv([
    ["hour", "average_incoming"],
    ...volume.hourly.map((count, hour) => [hour, count]),
  ]);

  const team = toCsv([
    ["user_id", "name", "role", "presence", "last_seen_at", "open", "replies", "median_reply_minutes"],
    ...replies.team.map((member) => [
      member.userId,
      member.name,
      member.role,
      member.presence,
      member.lastSeenAt,
      member.open,
      member.replies,
      member.medianMinutes,
    ]),
  ]);

  const pipelineNames = new Map(pipeline.pipelines.map((item) => [item.id, item.name]));
  const stages = toCsv([
    ["pipeline_id", "pipeline_name", "stage_id", "stage_name", "deal_count", "total_value", "currency"],
    ...pipeline.stages.map((stage) => [
      stage.pipelineId,
      pipelineNames.get(stage.pipelineId) ?? "",
      stage.id,
      stage.name,
      stage.dealCount,
      stage.totalValue,
      currency,
    ]),
  ]);

  const pipelineStats = toCsv([
    ["pipeline_id", "pipeline_name", "won", "lost", "avg_days_to_win", "idle_deals"],
    ...pipeline.stats.map((stat) => [
      stat.pipelineId,
      pipelineNames.get(stat.pipelineId) ?? "",
      stat.won,
      stat.lost,
      stat.avgDaysToWin,
      stat.idleDeals,
    ]),
  ]);

  const latest = campaigns.latestBroadcast;
  const campaignsCsv = toCsv([
    [
      "latest_broadcast_id",
      "latest_broadcast_name",
      "latest_broadcast_status",
      "latest_broadcast_at",
      "latest_broadcast_recipients",
      "latest_broadcast_delivered",
      "latest_broadcast_read",
      "latest_broadcast_replied",
      "latest_broadcast_failed",
      "automation_runs",
      "automation_failed",
      "flow_failed",
      "top_failing_flow_id",
      "top_failing_flow_name",
      "top_failing_flow_failed",
      "templates_approved",
      "templates_rejected",
    ],
    [
      latest?.id ?? null,
      latest?.name ?? null,
      latest?.status ?? null,
      latest?.at ?? null,
      latest?.recipients ?? null,
      latest?.delivered ?? null,
      latest?.read ?? null,
      latest?.replied ?? null,
      latest?.failed ?? null,
      campaigns.automationRuns,
      campaigns.automationFailed,
      campaigns.flowFailed,
      campaigns.topFailingFlow?.id ?? null,
      campaigns.topFailingFlow?.name ?? null,
      campaigns.topFailingFlow?.failed ?? null,
      campaigns.templatesApproved,
      campaigns.templatesRejected,
    ],
  ]);

  const queue = toCsv([
    [
      "conversation_id",
      "contact_name",
      "contact_phone",
      "preview",
      "waiting_since",
      "window_closes_at",
      "assigned_agent_id",
      "handed_off",
    ],
    ...attention.queue.map((item) => [
      item.conversationId,
      item.contactName,
      item.contactPhone,
      item.preview,
      item.waitingSince,
      item.windowClosesAt,
      item.assignedAgentId,
      item.handedOff,
    ]),
  ]);

  const failed = toCsv([
    [
      "message_id",
      "conversation_id",
      "contact_name",
      "contact_phone",
      "preview",
      "error_code",
      "error_title",
      "at",
    ],
    ...attention.failedMessages.map((item) => [
      item.id,
      item.conversationId,
      item.contactName,
      item.contactPhone,
      item.preview,
      item.errorCode,
      item.errorTitle,
      item.at,
    ]),
  ]);

  const activityCsv = toCsv([
    ["id", "kind", "text", "at", "href"],
    ...(activity ?? []).map((item) => [item.id, item.kind, item.text, item.at, item.href ?? null]),
  ]);

  const json = `${JSON.stringify(
    {
      currency,
      activityIncluded: activity != null,
      overview,
      activity: activity ?? [],
    },
    null,
    2,
  )}\n`;

  return [
    { name: "summary.csv", content: summary },
    { name: "volume.csv", content: volumeCsv },
    { name: "hourly.csv", content: hourly },
    { name: "team.csv", content: team },
    { name: "pipeline_stages.csv", content: stages },
    { name: "pipeline_stats.csv", content: pipelineStats },
    { name: "campaigns.csv", content: campaignsCsv },
    { name: "reply_queue.csv", content: queue },
    { name: "failed_messages.csv", content: failed },
    { name: "activity.csv", content: activityCsv },
    { name: "dashboard.json", content: json },
  ];
}

export function dashboardReportFilename(overview: DashboardOverview): string {
  const day = overview.generatedAt.slice(0, 10) || "report";
  return `wacrm-dashboard-${overview.days}d-${day}.zip`;
}

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc ^= bytes[i];
    for (let bit = 0; bit < 8; bit++) {
      const mask = -(crc & 1);
      crc = (crc >>> 1) ^ (0xedb88320 & mask);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function u16(value: number): Uint8Array {
  const out = new Uint8Array(2);
  out[0] = value & 0xff;
  out[1] = (value >>> 8) & 0xff;
  return out;
}

function u32(value: number): Uint8Array {
  const out = new Uint8Array(4);
  out[0] = value & 0xff;
  out[1] = (value >>> 8) & 0xff;
  out[2] = (value >>> 16) & 0xff;
  out[3] = (value >>> 24) & 0xff;
  return out;
}

function concat(parts: Uint8Array[]): Uint8Array {
  const size = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(size);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

/** Uncompressed ZIP so the report opens without an extra library. */
export function zipReportFiles(files: ReportFile[]): Uint8Array {
  const locals: Uint8Array[] = [];
  const centrals: Uint8Array[] = [];
  let offset = 0;

  for (const file of files) {
    const name = encoder.encode(file.name);
    const data = encoder.encode(file.content);
    const crc = crc32(data);
    const local = concat([
      u32(0x04034b50),
      u16(20),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(crc),
      u32(data.length),
      u32(data.length),
      u16(name.length),
      u16(0),
      name,
      data,
    ]);
    const central = concat([
      u32(0x02014b50),
      u16(20),
      u16(20),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(crc),
      u32(data.length),
      u32(data.length),
      u16(name.length),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(0),
      u32(offset),
      name,
    ]);
    locals.push(local);
    centrals.push(central);
    offset += local.length;
  }

  const centralDir = concat(centrals);
  const end = concat([
    u32(0x06054b50),
    u16(0),
    u16(0),
    u16(files.length),
    u16(files.length),
    u32(centralDir.length),
    u32(offset),
    u16(0),
  ]);

  return concat([...locals, centralDir, end]);
}

export function buildDashboardReport(input: DashboardReportInput): {
  filename: string;
  bytes: Uint8Array;
} {
  return {
    filename: dashboardReportFilename(input.overview),
    bytes: zipReportFiles(dashboardReportFiles(input)),
  };
}

export function downloadBytes(filename: string, bytes: Uint8Array, type: string) {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
