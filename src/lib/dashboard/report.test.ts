import { describe, expect, it } from "vitest";
import type { DashboardOverview } from "./overview";
import {
  buildDashboardReport,
  dashboardReportFiles,
  dashboardReportFilename,
  toCsv,
  zipReportFiles,
} from "./report";

const overview: DashboardOverview = {
  generatedAt: "2026-12-23T09:00:00.000Z",
  timeZone: "Asia/Baghdad",
  days: 7,
  unit: "day",
  periodStart: "2026-12-17T00:00:00.000Z",
  previousStart: "2026-12-10T00:00:00.000Z",
  previousEnd: "2026-12-17T00:00:00.000Z",
  replyTargetMinutes: 15,
  attention: {
    waiting: 1,
    oldestWaitingSince: "2026-12-23T08:00:00.000Z",
    waitingOverTarget: 1,
    unassigned: 1,
    windowsClosing: 0,
    failed: 1,
    failedMessages: [
      {
        id: "msg-1",
        conversationId: "conv-1",
        contactName: "Amina, K",
        contactPhone: "+9647700000000",
        preview: 'Said "hello"',
        errorCode: 131026,
        errorTitle: "Message undeliverable",
        at: "2026-12-23T07:00:00.000Z",
      },
    ],
    queue: [
      {
        conversationId: "conv-2",
        contactName: "Omar",
        contactPhone: "+9647700000001",
        avatarUrl: null,
        preview: "Need a quote",
        waitingSince: "2026-12-23T08:00:00.000Z",
        windowClosesAt: "2026-12-24T08:00:00.000Z",
        assignedAgentId: null,
        handedOff: false,
      },
    ],
  },
  replies: {
    medianHuman: 4.5,
    medianHumanPrevious: 6,
    team: [
      {
        userId: "user-1",
        name: "Hussein",
        avatarUrl: null,
        role: "admin",
        presence: "online",
        lastSeenAt: "2026-12-23T08:55:00.000Z",
        open: 3,
        replies: 12,
        medianMinutes: 3,
      },
    ],
    ai: { replies: 2, medianMinutes: 1 },
  },
  volume: {
    series: [
      {
        t: "2026-12-22",
        incoming: 8,
        outgoing: 5,
        newConversations: 2,
        resolved: 1,
        dealsWon: 0,
      },
    ],
    hourly: Array.from({ length: 24 }, (_, hour) => (hour === 10 ? 4 : 0)),
  },
  kpis: {
    newConversations: 6,
    newConversationsPrevious: 4,
    resolved: 3,
    resolvedPrevious: 2,
    dealsWon: 1,
    dealsWonPrevious: 0,
    dealsWonValue: 250,
    broadcastDelivered: 10,
    broadcastRead: 4,
    broadcastDeliveredPrevious: 8,
    broadcastReadPrevious: 2,
  },
  pipeline: {
    pipelines: [{ id: "pipe-1", name: "Sales" }],
    stages: [
      {
        id: "stage-1",
        pipelineId: "pipe-1",
        name: "Qualified",
        color: "#000",
        dealCount: 2,
        totalValue: 400,
      },
    ],
    stats: [
      {
        pipelineId: "pipe-1",
        won: 1,
        lost: 0,
        avgDaysToWin: 5,
        idleDeals: 1,
      },
    ],
  },
  campaigns: {
    latestBroadcast: {
      id: "bc-1",
      name: "December offer",
      status: "sent",
      at: "2026-12-20T10:00:00.000Z",
      recipients: 20,
      delivered: 18,
      read: 9,
      replied: 3,
      failed: 2,
    },
    automationRuns: 7,
    automationFailed: 1,
    flowFailed: 0,
    topFailingFlow: null,
    templatesApproved: 4,
    templatesRejected: 1,
  },
  setup: {
    whatsappConnected: true,
    hasContacts: true,
    hasApprovedTemplate: true,
    memberCount: 2,
    hasConversations: true,
  },
};

describe("toCsv", () => {
  it("quotes commas and quotes so a spreadsheet keeps the cell intact", () => {
    expect(toCsv([["name", "note"], ["Amina, K", 'Said "hello"']])).toContain(
      '"Amina, K","Said ""hello"""',
    );
  });
});

describe("dashboard report", () => {
  it("names the zip after the selected range and generation day", () => {
    expect(dashboardReportFilename(overview)).toBe("wacrm-dashboard-7d-2026-12-23.zip");
  });

  it("writes one analysis table per dashboard section", () => {
    const files = dashboardReportFiles({
      overview,
      currency: "USD",
      activity: [
        {
          id: "act-1",
          kind: "message",
          text: "New message from Omar",
          at: "2026-12-23T08:00:00.000Z",
          href: "/inbox",
        },
      ],
    });
    const byName = Object.fromEntries(files.map((file) => [file.name, file.content]));

    expect(Object.keys(byName)).toEqual([
      "summary.csv",
      "volume.csv",
      "hourly.csv",
      "team.csv",
      "pipeline_stages.csv",
      "pipeline_stats.csv",
      "campaigns.csv",
      "reply_queue.csv",
      "failed_messages.csv",
      "activity.csv",
      "dashboard.json",
    ]);
    expect(byName["summary.csv"]).toContain("broadcast_read_rate_percent");
    expect(byName["summary.csv"]).toContain(",40,");
    expect(byName["volume.csv"]).toContain("2026-12-22,8,5,2,1,0");
    expect(byName["hourly.csv"]).toContain("10,4");
    expect(byName["team.csv"]).toContain("Hussein");
    expect(byName["pipeline_stages.csv"]).toContain("Sales,stage-1,Qualified,2,400,USD");
    expect(byName["failed_messages.csv"]).toContain('"Amina, K"');
    expect(byName["activity.csv"]).toContain("New message from Omar");
    expect(JSON.parse(byName["dashboard.json"]).overview.days).toBe(7);
  });

  it("packs the tables into a zip that starts with a local file header", () => {
    const report = buildDashboardReport({ overview, activity: null, currency: "USD" });
    expect(report.filename).toBe("wacrm-dashboard-7d-2026-12-23.zip");
    expect(Array.from(report.bytes.slice(0, 4))).toEqual([0x50, 0x4b, 0x03, 0x04]);
    const text = new TextDecoder().decode(report.bytes);
    expect(text).toContain("summary.csv");
    expect(text).toContain("dashboard.json");
    expect(zipReportFiles([{ name: "summary.csv", content: "a,b\n" }]).length).toBeGreaterThan(30);
  });
});
