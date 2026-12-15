import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { hu } from "date-fns/locale";
import { CalendarIcon } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BOOKING } from "@/data/restaurant";
import { fromDateKey, getTimeSlots, timeToMinutes, toDateKey } from "@/lib/timeSlots";
import { cn } from "@/lib/utils";
import { reservationDetailsSchema, type ReservationDetailsValues } from "@/lib/validation";

export interface ReservationDetails {
  date: string;
  time: string;
  partySize: number;
}

interface ReservationDetailsFormProps {
  initial: ReservationDetails | null;
  onSubmit: (details: ReservationDetails) => void;
}

const PARTY_SIZES = Array.from(
  { length: BOOKING.maxPartySize - BOOKING.minPartySize + 1 },
  (_, index) => BOOKING.minPartySize + index,
);

function startOfToday(): Date {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

/** An arrival time that has already passed today cannot be booked. */
function isSlotInPast(date: Date | undefined, slot: string): boolean {
  if (!date || toDateKey(date) !== toDateKey(new Date())) return false;
  const now = new Date();
  return timeToMinutes(slot) <= now.getHours() * 60 + now.getMinutes();
}

export function ReservationDetailsForm({ initial, onSubmit }: ReservationDetailsFormProps) {
  const [calendarOpen, setCalendarOpen] = useState(false);
  const form = useForm<ReservationDetailsValues>({
    resolver: zodResolver(reservationDetailsSchema),
    defaultValues: initial
      ? { date: fromDateKey(initial.date), time: initial.time, partySize: initial.partySize }
      : { time: "", partySize: 2 },
  });

  const selectedDate = form.watch("date");
  const today = startOfToday();
  const lastDay = new Date(today);
  lastDay.setDate(lastDay.getDate() + BOOKING.maxDaysAhead);

  const submit = (values: ReservationDetailsValues) => {
    if (isSlotInPast(values.date, values.time)) {
      form.setError("time", { message: "Ez az időpont már elmúlt. Válasszon későbbit." });
      return;
    }
    onSubmit({ date: toDateKey(values.date), time: values.time, partySize: values.partySize });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(submit)} noValidate className="space-y-6">
        <div className="grid gap-5 sm:grid-cols-3">
          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Dátum</FormLabel>
                <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        type="button"
                        variant="outline"
                        className={cn(
                          "h-11 w-full justify-start text-left font-normal",
                          !field.value && "text-muted-foreground",
                        )}
                      >
                        <CalendarIcon aria-hidden />
                        {field.value
                          ? format(field.value, "yyyy. MMM d., EEE", { locale: hu })
                          : "Válasszon dátumot"}
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      locale={hu}
                      selected={field.value}
                      onSelect={(date) => {
                        if (!date) return;
                        field.onChange(date);
                        setCalendarOpen(false);
                      }}
                      disabled={{ before: today, after: lastDay }}
                      startMonth={today}
                      endMonth={lastDay}
                      autoFocus
                      className="pointer-events-auto p-3"
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="time"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Érkezés időpontja</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="h-11 w-full">
                      <SelectValue placeholder="Válasszon időpontot" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {getTimeSlots().map((slot) => (
                      <SelectItem key={slot} value={slot} disabled={isSlotInPast(selectedDate, slot)}>
                        {slot}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="partySize"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Vendégek száma</FormLabel>
                <Select
                  value={String(field.value)}
                  onValueChange={(value) => field.onChange(Number(value))}
                >
                  <FormControl>
                    <SelectTrigger className="h-11 w-full">
                      <SelectValue placeholder="Hány fő?" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {PARTY_SIZES.map((size) => (
                      <SelectItem key={size} value={String(size)}>
                        {size} fő
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <p className="text-sm text-muted-foreground">
          Az asztalt az érkezéstől számított {BOOKING.slotDurationMinutes / 60} órára tartjuk fenn.{" "}
          {BOOKING.maxPartySize} főnél nagyobb társaság esetén kérjük, keressen minket telefonon.
        </p>

        <Button type="submit" size="lg" className="w-full sm:w-auto">
          Szabad helyek megtekintése
        </Button>
      </form>
    </Form>
  );
}
