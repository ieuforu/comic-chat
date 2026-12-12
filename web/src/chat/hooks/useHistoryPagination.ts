import { useCallback, useEffect, useRef, useState } from "react";
import type { Dispatch, RefObject, SetStateAction } from "react";

import { HISTORY_PAGE_SIZE } from "../constants";
import { mergeOlder, snapshotHasOlder } from "../messages";
import type { EventMessage, HistoryResponse } from "../types";

interface UseHistoryPaginationOptions {
  messages: EventMessage[];
  setMessages: Dispatch<SetStateAction<EventMessage[]>>;
  scrollRef: RefObject<HTMLUListElement | null>;
  sentinelRef: RefObject<HTMLLIElement | null>;
  onBeforePrepend: () => void;
}

export function useHistoryPagination({
  messages,
  setMessages,
  scrollRef,
  sentinelRef,
  onBeforePrepend,
}: UseHistoryPaginationOptions) {
  const [hasMore, setHasMore] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [olderError, setOlderError] = useState(false);
  const loadingOlderRef = useRef(false);
  const messagesRef = useRef(messages);
  const epochRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const markSnapshot = useCallback((historyLength: number, truncated: boolean | undefined) => {
    epochRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    loadingOlderRef.current = false;
    setLoadingOlder(false);
    setOlderError(false);
    setHasMore(snapshotHasOlder(historyLength, truncated));
  }, []);

  const loadOlder = useCallback(async () => {
    if (loadingOlderRef.current || !hasMore) return;

    const oldest = messagesRef.current.find((message) => typeof message.seq === "number")?.seq;
    if (!oldest || oldest <= 1) {
      setHasMore(false);
      return;
    }

    const epoch = epochRef.current;
    const controller = new AbortController();
    abortRef.current = controller;

    loadingOlderRef.current = true;
    setLoadingOlder(true);
    setOlderError(false);

    try {
      const res = await fetch(`/api/history?before=${oldest}&limit=${HISTORY_PAGE_SIZE}`, {
        credentials: "same-origin",
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`history ${res.status}`);

      const page = (await res.json()) as HistoryResponse;
      if (epochRef.current !== epoch) return;

      const older = page.messages ?? [];

      if (older.length > 0) {
        onBeforePrepend();
        setMessages((prev) => mergeOlder(prev, older));
      }

      setHasMore(Boolean(page.hasMore));
    } catch {
      if (epochRef.current !== epoch || controller.signal.aborted) return;
      setOlderError(true);
    } finally {
      if (epochRef.current === epoch) {
        abortRef.current = null;
        loadingOlderRef.current = false;
        setLoadingOlder(false);
      }
    }
  }, [hasMore, onBeforePrepend, setMessages]);

  // 滚到顶部附近时自动加载上一页；失败时暂停自动触发，交给重试按钮手动触发，避免每次新消息到达都重复打接口。
  useEffect(() => {
    if (!hasMore || olderError) return;

    const root = scrollRef.current;
    const target = sentinelRef.current;
    if (!root || !target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) void loadOlder();
      },
      { root, rootMargin: "240px 0px 0px 0px" },
    );

    observer.observe(target);

    return () => observer.disconnect();
  }, [hasMore, olderError, loadOlder, scrollRef, sentinelRef]);

  return {
    hasMore,
    loadingOlder,
    olderError,
    loadOlder,
    markSnapshot,
  };
}
