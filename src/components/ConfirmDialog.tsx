'use client';
import * as Dialog from '@radix-ui/react-dialog';
import { useState } from 'react';
// shadcn-style, copy-owned wrapper over Radix Dialog (focus trap, Esc to close, aria labels built in).
export function useConfirm() {
  const [s, setS] = useState<{ msg: string; res: (v: boolean) => void } | null>(null);
  const ask = (msg: string) => new Promise<boolean>((res) => setS({ msg, res }));
  const close = (v: boolean) => { s?.res(v); setS(null); };
  const dialog = (
    <Dialog.Root open={!!s} onOpenChange={(o) => { if (!o) close(false); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40" />
        <Dialog.Content className="fixed left-1/2 top-1/3 w-[90vw] max-w-sm -translate-x-1/2 rounded border border-stone-300 bg-white p-4">
          <Dialog.Title className="font-semibold">Please confirm</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm">{s?.msg}</Dialog.Description>
          <div className="mt-4 flex justify-end gap-2"><button className="btn2" onClick={() => close(false)}>Cancel</button><button className="btn" onClick={() => close(true)}>Confirm</button></div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
  return { ask, dialog };
}
