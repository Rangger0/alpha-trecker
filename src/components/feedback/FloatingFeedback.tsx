import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from "react";
import { useLocation } from "react-router-dom";
import { Bot, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/contexts/AuthContext";
import { submitFeedback } from "@/services/feedback";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const MIN_FEEDBACK_MESSAGE_LENGTH = 8;

export function FloatingFeedback() {
  const location = useLocation();
  const { session } = useAuth();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [contact, setContact] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const dragState = useRef({ active: false, moved: false, offsetX: 0, offsetY: 0 });

  const currentRoute = `${location.pathname}${location.search}${location.hash}`;
  const currentPageUrl = typeof window !== "undefined" ? window.location.href : currentRoute;
  const userId = session?.user?.id ?? null;
  const userEmail = session?.user?.email ?? "";
  const trimmedMessageLength = message.trim().length;

  useEffect(() => {
    const handlePointerMove = (event: globalThis.PointerEvent) => {
      if (!dragState.current.active) return;

      dragState.current.moved = true;
      const buttonSize = 64;
      setPosition({
        x: Math.min(Math.max(8, event.clientX - dragState.current.offsetX), window.innerWidth - buttonSize - 8),
        y: Math.min(Math.max(8, event.clientY - dragState.current.offsetY), window.innerHeight - buttonSize - 8),
      });
    };
    const handlePointerUp = () => {
      dragState.current.active = false;
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    dragState.current = {
      active: true,
      moved: false,
      offsetX: event.clientX - bounds.left,
      offsetY: event.clientY - bounds.top,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleClick = () => {
    if (dragState.current.moved) {
      dragState.current.moved = false;
      return;
    }
    setOpen(true);
  };

  const resetForm = () => {
    setOpen(false);
    setMessage("");
    setContact("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedMessage = message.trim();
    const trimmedContact = contact.trim();

    if (!session?.user) {
      toast.error("Harap login dulu untuk kirim feedback.");
      return;
    }

    if (trimmedMessage.length < MIN_FEEDBACK_MESSAGE_LENGTH) {
      toast.error(
        `Feedback minimal ${MIN_FEEDBACK_MESSAGE_LENGTH} karakter. Sekarang baru ${trimmedMessage.length}.`,
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await submitFeedback({
        route: currentRoute,
        pageUrl: currentPageUrl,
        message: trimmedMessage,
        contact: trimmedContact,
        userId,
        userEmail,
      });

      if (result.notificationStatus === "sent") {
        toast.success("Feedback masuk ke inbox tim. Notifikasi Telegram juga terkirim.");
      } else if (result.notificationStatus === "failed") {
        toast.success("Feedback masuk ke inbox tim, tapi notifikasi Telegram belum terkirim.");
      } else {
        toast.success("Feedback masuk ke inbox tim.");
      }

      resetForm();
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Feedback gagal dikirim ke server.";

      toast.error(`${errorMessage} Feedback belum tersimpan. Coba kirim ulang setelah koneksi pulih.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div
        className={`pointer-events-none fixed z-[120] flex items-end justify-end ${position ? "" : "bottom-4 right-4 sm:bottom-6 sm:right-6"}`}
        style={position ? { left: position.x, top: position.y } : undefined}
      >
        <button
          type="button"
          onPointerDown={handlePointerDown}
          onClick={handleClick}
          className="pointer-events-auto group relative flex h-16 w-16 touch-none items-center justify-center glossy rounded-[1.45rem] border border-[var(--border-strong)] bg-[color:color-mix(in_srgb,var(--surface)_90%,transparent)] shadow-sm transition-all duration-200 hover:border-[color:color-mix(in_srgb,var(--accent)_42%,var(--border)_58%)]"
          aria-label="Open Robot Live feedback"
          title="Robot Live - drag to move"
        >
          <span className="relative flex h-12 w-12 items-center justify-center rounded-[1rem] border border-[var(--border)] bg-[var(--surface-2)]">
            <span className="absolute inset-1 rounded-[0.8rem] bg-[color:color-mix(in_srgb,var(--accent)_14%,transparent)] transition-opacity duration-200 group-hover:opacity-100" />
            <Bot className="relative h-5.5 w-5.5 text-[var(--accent)]" />
            <span className="absolute right-1.5 top-1.5 flex h-2.5 w-2.5">
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full border border-[color:color-mix(in_srgb,var(--accent)_42%,var(--border)_58%)] bg-[var(--accent)]" />
            </span>
          </span>
          <span className="sr-only">Robot Live feedback</span>
        </button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="w-[min(480px,calc(100vw-24px))] max-w-[480px] max-h-[85vh] overflow-auto border-[var(--border)] bg-[var(--surface)] p-0 text-[var(--text)] shadow-sm"
          showCloseButton={false}
        >
          <div className="rounded-[inherit] border border-[var(--border)] p-5">
            <DialogHeader className="text-left">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-[var(--muted)]">
                <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
                Robot live
              </div>
              <DialogTitle className="mt-3 text-xl font-semibold text-[var(--text)]">Kirim feedback</DialogTitle>
              <DialogDescription className="text-sm leading-6 text-[var(--muted)]">
                Feedback akan masuk ke database dulu. Kalau notifikasi Telegram aktif, operator juga langsung dapat alert.
              </DialogDescription>
            </DialogHeader>

            <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <label className="text-[11px] font-mono uppercase tracking-[0.22em] text-[var(--muted)]">
                  Halaman aktif
                </label>
                <div className="rounded-[1rem] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2.5 text-sm text-[var(--text)]">
                  {currentRoute}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-mono uppercase tracking-[0.22em] text-[var(--muted)]">
                  User
                </label>
                <div className="rounded-[1rem] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2.5 text-sm text-[var(--text)]">
                  {userEmail || "Guest / belum login"}
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="feedback-contact" className="text-[11px] font-mono uppercase tracking-[0.22em] text-[var(--muted)]">
                  Kontak opsional
                </label>
                <Input
                  id="feedback-contact"
                  value={contact}
                  onChange={(event) => setContact(event.target.value)}
                  placeholder="Telegram, Discord, email, atau username"
                  className="h-11 rounded-[1rem] border-[var(--border)] bg-[var(--surface-2)]"
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="feedback-message" className="text-[11px] font-mono uppercase tracking-[0.22em] text-[var(--muted)]">
                  Pesan
                </label>
                <Textarea
                  id="feedback-message"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Tulis bug, ide fitur, atau hal yang terasa aneh di halaman ini..."
                  className="min-h-[140px] rounded-[1rem] border-[var(--border)] bg-[var(--surface-2)]"
                  disabled={isSubmitting}
                />
                <p className="text-[11px] leading-5 text-[var(--muted)]">
                  Minimal {MIN_FEEDBACK_MESSAGE_LENGTH} karakter.
                  {trimmedMessageLength > 0 ? ` Sekarang: ${trimmedMessageLength}.` : ""}
                </p>
              </div>

              <div className="rounded-[1rem] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-3 text-xs leading-5 text-[var(--muted)]">
                Setelah kirim, feedback akan disimpan ke <span className="font-semibold text-[var(--text)]">feedback_messages</span>.
                Kalau edge function Telegram aktif, tim juga dapat notifikasi tanpa harus buka form ini satu-satu.
              </div>

              <div className="flex justify-end">
                <Button
                  type="submit"
                  className="h-11 rounded-[1rem] bg-[var(--accent)] px-5 text-[var(--on-accent)] hover:opacity-95"
                  disabled={isSubmitting}
                >
                  <Send className="h-4 w-4" />
                  {isSubmitting ? "Mengirim..." : "Kirim feedback"}
                </Button>
              </div>
            </form>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
