import { beforeEach, expect, test, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
import { api, ApiError } from "./api";
import type { Application } from "./types";
vi.mock("./api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./api")>()),
  api: { list: vi.fn(), save: vi.fn(), remove: vi.fn() },
}));
const sample: Application = {
  id: 1,
  company: "Example GmbH",
  position: "Developer",
  location: "Berlin",
  status: "Applied",
  applied_on: "2026-11-10",
  follow_up_on: null,
  job_url: null,
  notes: "",
};
beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(api.list).mockResolvedValue([sample]);
});
test("loads applications and filters by search and status", async () => {
  const user = userEvent.setup();
  render(<App />);
  expect(
    await screen.findByRole("button", { name: "Example GmbH" }),
  ).toBeInTheDocument();
  await user.type(screen.getByRole("searchbox"), "Hamburg");
  expect(screen.getByText("No matching applications")).toBeInTheDocument();
  await user.clear(screen.getByRole("searchbox"));
  await user.click(screen.getByRole("button", { name: "Interview" }));
  expect(
    screen.queryByRole("button", { name: "Example GmbH" }),
  ).not.toBeInTheDocument();
});
test("creates an application and displays it after saving", async () => {
  vi.mocked(api.list).mockResolvedValue([]);
  vi.mocked(api.save).mockResolvedValue(sample);
  const user = userEvent.setup();
  render(<App />);
  await screen.findByText("Your journey starts with one application.");
  await user.click(screen.getByRole("button", { name: "New application" }));
  await user.type(screen.getByLabelText("Company *"), "Example GmbH");
  await user.type(screen.getByLabelText("Job title *"), "Developer");
  await user.click(screen.getByRole("button", { name: "Save application" }));
  expect(
    await screen.findByRole("button", { name: "Example GmbH" }),
  ).toBeInTheDocument();
  expect(api.save).toHaveBeenCalledWith(
    expect.objectContaining({
      company: "Example GmbH",
      position: "Developer",
      status: "To apply",
      job_url: null,
    }),
    undefined,
  );
});
test("keeps the form open and shows validation errors when saving fails", async () => {
  vi.mocked(api.save).mockRejectedValue(
    new ApiError("The company field is invalid.", {
      company: ["The company field is invalid."],
    }),
  );
  const user = userEvent.setup();
  render(<App />);
  await screen.findByRole("button", { name: "Example GmbH" });
  await user.click(screen.getByRole("button", { name: "Edit Example GmbH" }));
  await user.click(screen.getByRole("button", { name: "Save application" }));
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "The company field is invalid.",
  );
  expect(
    screen.getByRole("dialog", { name: "Edit application" }),
  ).toBeInTheDocument();
});
test("requires confirmation before deleting an application", async () => {
  vi.mocked(api.remove).mockResolvedValue(undefined);
  const user = userEvent.setup();
  render(<App />);
  await screen.findByRole("button", { name: "Example GmbH" });
  await user.click(screen.getByRole("button", { name: "Delete Example GmbH" }));
  expect(api.remove).not.toHaveBeenCalled();
  const dialog = screen.getByRole("dialog", {
    name: "Delete this application?",
  });
  await user.click(
    within(dialog).getByRole("button", { name: "Delete application" }),
  );
  await waitFor(() => expect(api.remove).toHaveBeenCalledWith(1));
  expect(await screen.findByText("Application deleted.")).toBeInTheDocument();
});
test("shows a load error and allows retry", async () => {
  vi.mocked(api.list).mockRejectedValueOnce(new Error("Server unavailable"));
  const user = userEvent.setup();
  render(<App />);
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Server unavailable",
  );
  await user.click(screen.getByRole("button", { name: "Retry loading" }));
  expect(
    await screen.findByRole("button", { name: "Example GmbH" }),
  ).toBeInTheDocument();
});

test.each([
  ["View all applications", "All applications", true],
  ["View applied applications", "Applied", true],
  ["View interview applications", "Interview", false],
  ["View offer applications", "Offer", false],
])(
  "dashboard action %s opens the correct list and clears stale search",
  async (action, filter, hasSample) => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByRole("button", { name: "Example GmbH" });
    await user.type(screen.getByRole("searchbox"), "unmatched");
    await user.click(screen.getByRole("button", { name: action as string }));
    expect(screen.getByRole("searchbox")).toHaveValue("");
    expect(
      screen.getByRole("button", { name: filter as string }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("heading", { name: /Your applications/ }),
    ).toHaveFocus();
    expect(!!screen.queryByRole("button", { name: "Example GmbH" })).toBe(
      hasSample,
    );
    expect(
      screen.queryByRole("region", { name: "Application statistics" }),
    ).not.toBeInTheDocument();
  },
);

test("chart status works with the keyboard, including an empty status", async () => {
  const user = userEvent.setup();
  render(<App />);
  await screen.findByRole("button", { name: "Example GmbH" });
  screen.getByRole("button", { name: "Show rejected applications" }).focus();
  await user.keyboard("{Enter}");
  expect(
    screen.getByRole("button", { name: "Rejected" }),
  ).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByText("No matching applications")).toBeInTheDocument();
});

test("follow-up action focuses the date and saves it with the existing application", async () => {
  const user = userEvent.setup();
  vi.mocked(api.save).mockResolvedValue({
    ...sample,
    follow_up_on: "2026-12-15",
  });
  render(<App />);
  await screen.findByRole("button", { name: "Example GmbH" });
  await user.click(
    screen.getByRole("button", { name: "Choose an application" }),
  );
  await user.click(
    screen.getByRole("button", { name: "Set follow-up for Example GmbH" }),
  );
  const date = screen.getByLabelText("Follow-up date");
  expect(date).toHaveFocus();
  await user.type(date, "2026-12-15");
  await user.click(screen.getByRole("button", { name: "Save application" }));
  await waitFor(() =>
    expect(api.save).toHaveBeenCalledWith(
      expect.objectContaining({
        company: sample.company,
        status: sample.status,
        follow_up_on: "2026-12-15",
      }),
      sample.id,
    ),
  );
  expect(
    await screen.findByRole("button", {
      name: "Change follow-up for Example GmbH",
    }),
  ).toHaveTextContent("15 Dec 2026");
});

test("the empty follow-up action starts a first application", async () => {
  vi.mocked(api.list).mockResolvedValue([]);
  const user = userEvent.setup();
  render(<App />);
  await screen.findByText("Your journey starts with one application.");
  await user.click(
    screen.getByRole("button", { name: "Add an application" }),
  );
  expect(
    screen.getByRole("dialog", { name: "New application" }),
  ).toBeInTheDocument();
  expect(screen.getByLabelText("Company *")).toHaveFocus();
});
