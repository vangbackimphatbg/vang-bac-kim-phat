import React, { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import type { z } from "zod";
import { Button } from "./Button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./Dialog";
import { FileDropzone } from "./FileDropzone";
import { getShopBackups, type OutputType } from "../endpoints/shop/backups_GET.schema";
import { postShopRestore } from "../endpoints/shop/restore_POST.schema";
import { schema } from "../endpoints/shop_POST.schema";
import styles from "./ShopBackupPanel.module.css";

type Payload = z.input<typeof schema>["payload"];
type Pending = { label: string; input: { backupId: string } | { payload: Payload } };

const formatter = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh",
});

export function ShopBackupPanel({ data, revision, ready }: { data: Payload; revision: number; ready: boolean }) {
  const [backups, setBackups] = useState<OutputType["backups"] | null>(null);
  const [issue, setIssue] = useState("");
  const [pending, setPending] = useState<Pending | null>(null);
  const [restoring, setRestoring] = useState(false);
  const busy = useRef(false);

  useEffect(() => {
    if (!ready) return;
    const controller = new AbortController();
    getShopBackups(controller.signal).then(({ backups }) => {
      if (!controller.signal.aborted) setBackups(backups);
    }).catch(() => {
      if (!controller.signal.aborted) setIssue("Không tải được lịch sử sao lưu. Hãy tải lại trang.");
    });
    return () => controller.abort();
  }, [ready, revision]);

  function download() {
    const contents = JSON.stringify({ format: "kimphat.backup", version: 1, exportedAt: new Date().toISOString(), data });
    const url = URL.createObjectURL(new Blob([contents], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "KimPhat-sao-luu-" + new Date().toISOString().slice(0, 10) + ".json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function chooseFile(file: File | undefined) {
    if (!file || busy.current) return;
    setIssue("");
    try {
      const raw: unknown = JSON.parse(await file.text());
      let data: unknown = raw;
      if (raw && typeof raw === "object" && "format" in raw) {
        if (raw.format !== "kimphat.backup" || !("version" in raw) || raw.version !== 1 || !("data" in raw)) {
          throw new Error("Định dạng tệp sao lưu chưa được hỗ trợ.");
        }
        data = raw.data;
      }
      const result = schema.safeParse({ revision, payload: data });
      if (!result.success) throw new Error("Tệp chưa đúng định dạng sao lưu Kim Phát.");
      const preview = result.data.payload;
      setPending({
        label: file.name + " · " + preview.items.length + " mặt hàng, " + preview.sales.length + " phiếu bán, " + preview.customers.length + " khách hàng",
        input: { payload: preview },
      });
    } catch (error) {
      setIssue(error instanceof SyntaxError ? "Tệp JSON không đọc được." :
        error instanceof Error ? error.message : "Không đọc được tệp sao lưu.");
    }
  }

  async function restore() {
    if (!ready || !pending || busy.current) return;
    busy.current = true;
    setRestoring(true);
    setIssue("");
    try {
      await postShopRestore({ revision, ...pending.input });
      window.location.reload();
    } catch (error) {
      setIssue(error instanceof Error ? error.message : "Không khôi phục được dữ liệu.");
      setPending(null);
      busy.current = false;
      setRestoring(false);
    }
  }

  return <section className={styles.panel}>
    <h3>Sao lưu và khôi phục</h3>
    <p>Mỗi lần lưu sẽ cập nhật bản sao của ngày đó. Hệ thống giữ 30 bản sao theo ngày có thay đổi và 10 bản trước khi khôi phục.</p>
    <Button variant="outline" disabled={!ready || revision === 0} onClick={download}><Download size={17} /> Tải dữ liệu đã lưu (.json)</Button>
    <p>Lưu tệp ở nơi riêng tư ngoài hệ thống để có thể khôi phục nếu mất quyền truy cập dịch vụ.</p>
    {issue && <p role="alert">{issue}</p>}
    {ready && backups === null && !issue && <p role="status">Đang tải lịch sử sao lưu…</p>}
    {ready && backups?.length === 0 && <p>Chưa có bản sao trên máy chủ.</p>}
    {ready && !!backups?.length && <ul className={styles.list}>
      {backups.map((backup) => <li key={backup.id}>
        <span>{formatter.format(new Date(backup.createdAt))} · {backup.kind === "before_restore" ? "Trước khi khôi phục" : "Bản theo ngày"}</span>
        <Button size="sm" variant="outline" disabled={restoring} onClick={() => setPending({
          label: formatter.format(new Date(backup.createdAt)), input: { backupId: backup.id },
        })}>Chọn bản này</Button>
      </li>)}
    </ul>}
    <FileDropzone accept=".json" maxSize={4_000_000} disabled={!ready || restoring}
      title="Chọn hoặc thả tệp sao lưu JSON"
      subtitle="Chọn tệp sao lưu đã tải từ Kim Phát."
      onFilesSelected={(files) => void chooseFile(files[0])} />
    <Dialog open={pending !== null} onOpenChange={(open) => { if (!open && !busy.current) setPending(null); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Khôi phục dữ liệu cửa hàng?</DialogTitle>
          <DialogDescription>Khôi phục từ {pending?.label}. Dữ liệu hiện tại sẽ được lưu thành một bản riêng trước khi thay thế.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" disabled={restoring} onClick={() => setPending(null)}>Hủy</Button>
          <Button variant="destructive" disabled={!ready || restoring} onClick={() => void restore()}>{restoring ? "Đang khôi phục…" : "Xác nhận khôi phục"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </section>;
}