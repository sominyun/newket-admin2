import { Button, Label, Radio } from "flowbite-react";
import { useState, type ReactNode } from "react";
import type {
  ChangeNotification,
  TicketEventSchedule,
  TicketProvider,
} from "../../src/api/types";
import { PROVIDER_LABELS } from "../../src/api/types";
import {
  ARTIST_SEND_HOUR,
  formatSendTime,
  isAfter,
  nextSendTime,
  SALE_SEND_HOUR,
  type TicketChanges,
} from "../../src/utils/ticketChanges";
import { AppModal } from "../common/AppModal";
import { HelpTip } from "../common/HelpTip";

const formatSchedule = ({ day, time }: TicketEventSchedule) => {
  const weekday = new Date(day).toLocaleDateString("ko-KR", {
    weekday: "short",
  });
  return `${day.replace(/-/g, ".")} (${weekday}) ${time.slice(0, 5)}`;
};

const bySchedule = (a: TicketEventSchedule, b: TicketEventSchedule) =>
  `${a.day}${a.time}`.localeCompare(`${b.day}${b.time}`);

const toArtistName = (name: string) =>
  name.match(/\*\*([^*]+)\*\*/)?.[1] ?? name;

function ChangeGroup({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4">
      <div>
        <h4 className="text-sm font-semibold text-gray-900">{title}</h4>
        <p className="text-sm text-gray-500">{description}</p>
      </div>
      {children}
    </section>
  );
}

function ChangeRow({ label, items }: { label: string; items: string[] }) {
  return (
    <div className="flex items-start gap-3 text-sm">
      <span className="w-16 shrink-0 text-gray-500">{label}</span>
      <ul className="min-w-0 flex-1 space-y-1 text-gray-900">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function NotifyChoice({
  name,
  label,
  items,
  sendTime,
  value,
  onChange,
}: {
  name: string;
  label: string;
  items: string[];
  sendTime: Date;
  value: boolean | null;
  onChange: (value: boolean) => void;
}) {
  const options = [
    {
      value: true,
      title: "알림 보내기",
      description: `${formatSendTime(sendTime)} 발송`,
    },
    {
      value: false,
      title: "알림 없이 수정",
      description: "빠뜨렸거나 잘못 적은 내용을 고칠 때",
    },
  ];

  return (
    <div className="space-y-3">
      <ChangeRow label={label} items={items} />

      <div
        role="radiogroup"
        aria-label={label}
        className="grid gap-3 sm:grid-cols-2"
      >
        {options.map((option) => (
          <Label
            key={option.title}
            className="has-checked:border-primary-600 has-checked:bg-primary-50 flex cursor-pointer items-start gap-3 rounded-lg border border-gray-200 p-3 hover:bg-gray-50"
          >
            <Radio
              name={name}
              className="mt-0.5"
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span>
              <span className="block font-medium text-gray-900">
                {option.title}
              </span>
              <span className="block text-xs font-normal text-gray-500">
                {option.description}
              </span>
            </span>
          </Label>
        ))}
      </div>
    </div>
  );
}

export function TicketChangeModal({
  changes,
  submitting,
  onClose,
  onSave,
}: {
  changes: TicketChanges;
  submitting: boolean;
  onClose: () => void;
  onSave: (notification: ChangeNotification) => void;
}) {
  const [notifySale, setNotifySale] = useState<boolean | null>(null);
  const [notifyArtist, setNotifyArtist] = useState<boolean | null>(null);
  const saleSendTime = nextSendTime(SALE_SEND_HOUR);
  const artistSendTime = nextSendTime(ARTIST_SEND_HOUR);

  const sales = [...changes.sales].sort(bySchedule);
  const toSaleItems = (schedules: typeof sales) => [
    ...new Set(
      schedules.map(
        (schedule) => `${schedule.type}: ${formatSchedule(schedule)}`,
      ),
    ),
  ];
  const upcomingSales = sales.filter((sale) => isAfter(sale, saleSendTime));
  const earlySales = sales.filter((sale) => !isAfter(sale, saleSendTime));
  const artistNames = changes.artists.map(({ name }) => toArtistName(name));
  const events = [...changes.events].sort(bySchedule).map(formatSchedule);

  const reserveSale = upcomingSales.length > 0 && Boolean(notifySale);
  const canNotify = upcomingSales.length > 0 || artistNames.length > 0;
  const hasSimpleChange =
    earlySales.length + events.length + changes.providers.length > 0;
  const undecided =
    (upcomingSales.length > 0 && notifySale === null) ||
    (artistNames.length > 0 && notifyArtist === null);

  return (
    <AppModal
      title="변경 내용을 확인해주세요"
      help={
        <HelpTip
          guide="ticket-notify"
          text="예매 중인 티켓에만 나옵니다. 예매처와 공연 일시만 바뀌면 알림을 보내지 않습니다."
        />
      }
      size="2xl"
      onClose={onClose}
      action={
        <Button
          type="button"
          disabled={undecided || submitting}
          onClick={() =>
            onSave({ sale: reserveSale, artist: Boolean(notifyArtist) })
          }
        >
          {submitting
            ? "수정하는 중..."
            : undecided
              ? "티켓 수정"
              : reserveSale || notifyArtist
                ? "수정하고 알림 예약"
                : "알림 없이 수정"}
        </Button>
      }
      hint={undecided ? "알림을 보낼지 먼저 골라주세요." : undefined}
    >
      {canNotify && (
        <ChangeGroup
          title="알림을 보낼 수 있는 변경"
          description="아티스트 알림을 켠 사용자에게 보낼지 고르세요. 발송 전까지는 홈 화면에서 취소할 수 있습니다."
        >
          {upcomingSales.length > 0 && (
            <NotifyChoice
              name="notifySale"
              label="예매 일정"
              items={toSaleItems(upcomingSales)}
              sendTime={saleSendTime}
              value={notifySale}
              onChange={setNotifySale}
            />
          )}
          {artistNames.length > 0 && (
            <NotifyChoice
              name="notifyArtist"
              label="아티스트"
              items={[artistNames.join(", ")]}
              sendTime={artistSendTime}
              value={notifyArtist}
              onChange={setNotifyArtist}
            />
          )}
        </ChangeGroup>
      )}

      {hasSimpleChange && (
        <ChangeGroup
          title="알림 없이 수정되는 변경"
          description="앱에 보이는 내용만 바뀝니다."
        >
          {changes.providers.length > 0 && (
            <ChangeRow
              label="예매처"
              items={changes.providers.map(
                (provider) => PROVIDER_LABELS[provider as TicketProvider],
              )}
            />
          )}
          {events.length > 0 && (
            <ChangeRow
              label="공연 일시"
              items={
                events.length > 3
                  ? [
                      `${events[0]} ~ ${events[events.length - 1]}, ${events.length}회`,
                    ]
                  : events
              }
            />
          )}
          {earlySales.length > 0 && (
            <ChangeRow
              label="예매 일정"
              items={[
                ...toSaleItems(earlySales),
                `다음 발송 시각(${formatSendTime(saleSendTime)})에는 이미 예매가 시작되어 알림을 보내지 않습니다.`,
              ]}
            />
          )}
        </ChangeGroup>
      )}
    </AppModal>
  );
}
