import { render, screen } from "@testing-library/react";
import { act } from "react";
import { CookiesProvider } from "react-cookie";
import Alert from "../../components/Alerts/Alert";

jest.mock("lib/parser", () => ({ parseHtml: (html: string) => html }));

import fetchMock from "jest-fetch-mock";
fetchMock.enableMocks();

const mockAlert = {
  databaseId: 101,
  name: "Test Alert",
  heading: "Heads up",
  message: "Branches closed Monday",
  type: "warning",
  darkMode: false,
  disableDismiss: false,
  noIcon: false,
  ctas: [{ ctaButtonText: "Learn more", ctaButtonUrl: "/holidays", ctaButtonType: "filled" }],
};

const renderAlert = (pageId?: string | number) =>
  act(async () => {
    render(
      <CookiesProvider>
        <Alert pageId={pageId} />
      </CookiesProvider>
    );
  });

beforeEach(() => {
  fetchMock.resetMocks();
  document.cookie = "alertClosed=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
});

describe("<Alert />", () => {
  it("fetches alerts for the page and renders them", async () => {
    fetchMock.mockResponseOnce(JSON.stringify({ alerts: [mockAlert] }));

    await renderAlert(42);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toMatch(/^\/wp-json\/cx\/v1\/alerts\/42\?t=\d+$/);
    expect(await screen.findByText("Branches closed Monday")).toBeTruthy();
    expect(screen.getByText("Heads up")).toBeTruthy();
    expect(screen.getByText("Learn more").getAttribute("href")).toBe("/holidays");
  });

  it("renders nothing when the API returns no alerts", async () => {
    fetchMock.mockResponseOnce(JSON.stringify({ alerts: [] }));

    await renderAlert(42);

    expect(document.querySelector("#alert-banner")).toBeNull();
  });

  it("does not call the API without a page id", async () => {
    await renderAlert(undefined);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(document.querySelector("#alert-banner")).toBeNull();
  });

  it("renders nothing when the API errors", async () => {
    fetchMock.mockResponseOnce("", { status: 500 });

    await renderAlert(42);

    expect(document.querySelector("#alert-banner")).toBeNull();
  });

  it("hides an alert that was previously dismissed", async () => {
    document.cookie = `alertClosed=${encodeURIComponent(JSON.stringify(["101"]))}; path=/`;
    fetchMock.mockResponseOnce(JSON.stringify({ alerts: [mockAlert] }));

    await renderAlert(42);

    const banner = document.querySelector("#alert-banner");
    expect(banner?.className).toContain("hidden");
  });
});
