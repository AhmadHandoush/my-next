"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { socket } from "@/lib/socket";
import { Clock, CheckCircle2, XCircle, Loader2 } from "lucide-react";

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const DAY_LABELS = {
    monday: "Mon",
    tuesday: "Tue",
    wednesday: "Wed",
    thursday: "Thu",
    friday: "Fri",
    saturday: "Sat",
    sunday: "Sun",
};

const DAY_FULL = {
    monday: "Monday",
    tuesday: "Tuesday",
    wednesday: "Wednesday",
    thursday: "Thursday",
    friday: "Friday",
    saturday: "Saturday",
    sunday: "Sunday",
};

function getWeekDates() {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(now);
    monday.setDate(now.getDate() + mondayOffset);

    const dates = {};
    DAYS.forEach((day, index) => {
        const d = new Date(monday);
        d.setDate(monday.getDate() + index);
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const dd = String(d.getDate()).padStart(2, "0");
        dates[day] = `${yyyy}-${mm}-${dd}`;
    });
    return dates;
}

export default function Slots({ slug }) {
    const [slots, setSlots] = useState(null);
    const [activeDay, setActiveDay] = useState("monday");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedByOthers, setSelectedByOthers] = useState(new Set());
    // mySelections: Set of "date:slotId" keys
    const [mySelections, setMySelections] = useState(new Set());
    const [selectingSlotId, setSelectingSlotId] = useState(null);

    const weekDates = useRef(getWeekDates()).current;
    const activeDate = weekDates[activeDay];

    const today = new Date().toLocaleDateString("en-US", { weekday: "long" }).toLowerCase();

    const fetchSelectedSlots = useCallback(
        (date) => {
            socket.emit("getSelectedSlots", { slug, date }, (response) => {
                if (response.success) {
                    setSelectedByOthers(new Set(response.data));
                }
            });
        },
        [slug]
    );

    useEffect(() => {
        if (!slug) return;

        socket.emit("joinRoom", { slug });

        setLoading(true);
        socket.emit("getWeeklySlots", { slug }, (response) => {
            setLoading(false);
            if (response.success) {
                setSlots(response.data);
            } else {
                setError(response.message);
            }
        });

        const handleSlotSelected = ({ date, slotId }) => {
            if (date === weekDates[activeDay]) {
                setSelectedByOthers((prev) => new Set([...prev, slotId]));
            }
        };

        const handleSlotDeselected = ({ date, slotId }) => {
            if (date === weekDates[activeDay]) {
                setSelectedByOthers((prev) => {
                    const next = new Set(prev);
                    next.delete(slotId);
                    return next;
                });
            }
        };

        socket.on("slotSelected", handleSlotSelected);
        socket.on("slotDeselected", handleSlotDeselected);

        return () => {
            socket.off("slotSelected", handleSlotSelected);
            socket.off("slotDeselected", handleSlotDeselected);
        };
    }, [slug, weekDates, activeDay]);

    useEffect(() => {
        if (slots && DAYS.includes(today)) {
            setActiveDay(today);
        }
    }, [slots, today]);

    useEffect(() => {
        if (!slug || !activeDate) return;
        fetchSelectedSlots(activeDate);
    }, [slug, activeDate, fetchSelectedSlots]);

    const handleSlotClick = useCallback(
        (slot) => {
            if (!slot.isActive) return;

            const slotId = slot.slotId;
            const date = activeDate;
            const selectionKey = `${date}:${slotId}`;

            if (mySelections.has(selectionKey)) {
                setSelectingSlotId(slotId);
                socket.emit("deselectSlot", { slug, date, slotId }, (response) => {
                    setSelectingSlotId(null);
                    if (response?.success) {
                        setMySelections((prev) => {
                            const next = new Set(prev);
                            next.delete(selectionKey);
                            return next;
                        });
                    }
                });
                return;
            }

            if (selectedByOthers.has(slotId)) return;

            setSelectingSlotId(slotId);
            socket.emit("selectSlot", { slug, date, slotId }, (response) => {
                setSelectingSlotId(null);
                if (response?.success) {
                    setMySelections((prev) => new Set([...prev, selectionKey]));
                }
            });
        },
        [slug, activeDate, mySelections, selectedByOthers]
    );

    if (loading) {
        return (
            <div className="mt-6 rounded-2xl border border-border bg-card p-6 animate-pulse">
                <div className="h-5 w-40 bg-muted rounded mb-4" />
                <div className="flex gap-2 mb-6">
                    {DAYS.map((d) => (
                        <div key={d} className="h-9 w-12 bg-muted rounded-full" />
                    ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                    {[1, 2].map((i) => (
                        <div key={i} className="h-20 bg-muted rounded-xl" />
                    ))}
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center">
                <XCircle className="h-8 w-8 text-destructive mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">{error}</p>
            </div>
        );
    }

    if (!slots) return null;

    const daySlots = slots[activeDay] || [];
    const activeSlots = daySlots.filter((s) => s.isActive);

    function getSlotState(slot) {
        if (!slot.isActive) return "unavailable";
        if (mySelections.has(`${activeDate}:${slot.slotId}`)) return "mine";
        if (selectedByOthers.has(slot.slotId)) return "reserved";
        return "available";
    }

    const mySelectionsForDay = daySlots.filter(
        (s) => s.isActive && mySelections.has(`${activeDate}:${s.slotId}`)
    );

    return (
        <div className="mt-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold tracking-tight">Available Time Slots</h3>
                <div className="flex items-center gap-2">
                    {mySelectionsForDay.length > 0 && (
                        <span className="text-xs text-primary bg-primary/10 px-2.5 py-1 rounded-full font-medium">
                            {mySelectionsForDay.length} selected
                        </span>
                    )}
                    <span className="text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
                        {activeSlots.length} available
                    </span>
                </div>
            </div>

            {/* Day Tabs */}
            <div className="flex gap-1.5 mb-5 overflow-x-auto pb-1 scrollbar-hide">
                {DAYS.map((day) => {
                    const isToday = day === today;
                    const isActive = day === activeDay;
                    const hasSlots = slots[day]?.some((s) => s.isActive);

                    return (
                        <button
                            key={day}
                            onClick={() => setActiveDay(day)}
                            className={`
                                relative flex flex-col items-center px-3 py-2 rounded-xl text-xs font-medium
                                transition-all duration-200 shrink-0 min-w-[48px]
                                ${isActive
                                    ? "bg-primary text-primary-foreground shadow-md scale-105"
                                    : "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                                }
                            `}
                        >
                            <span className="uppercase tracking-wider text-[10px]">{DAY_LABELS[day]}</span>
                            {isToday && (
                                <span className={`text-[9px] mt-0.5 font-semibold ${isActive ? "text-primary-foreground/70" : "text-primary"}`}>
                                    Today
                                </span>
                            )}
                            {hasSlots && !isActive && (
                                <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Day Label */}
            <p className="text-sm text-muted-foreground mb-3 font-medium">
                {DAY_FULL[activeDay]}
                <span className="ml-2 text-xs opacity-60">{activeDate}</span>
                {activeDay === today && (
                    <span className="ml-2 text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">Today</span>
                )}
            </p>

            {/* Slots Grid */}
            {daySlots.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 rounded-2xl border border-dashed border-border bg-muted/30">
                    <Clock className="h-8 w-8 text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">No slots available this day</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {daySlots.map((slot) => {
                        const state = getSlotState(slot);
                        const isSelecting = selectingSlotId === slot.slotId;

                        return (
                            <button
                                key={slot.slotId}
                                type="button"
                                disabled={state === "unavailable" || state === "reserved" || isSelecting}
                                onClick={() => handleSlotClick(slot)}
                                className={`
                                    group relative flex items-center gap-4 rounded-xl border p-4 text-left w-full
                                    transition-all duration-200
                                    ${state === "mine"
                                        ? "border-primary bg-primary/10 dark:bg-primary/20 ring-2 ring-primary/40 shadow-md"
                                        : state === "reserved"
                                            ? "border-amber-500/40 bg-amber-50/50 dark:bg-amber-950/20 opacity-75 cursor-not-allowed"
                                            : state === "available"
                                                ? "border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/20 hover:border-emerald-500/60 hover:shadow-sm cursor-pointer"
                                                : "border-border bg-muted/30 opacity-60 cursor-not-allowed"
                                    }
                                `}
                            >
                                {/* Icon */}
                                <div className={`
                                    flex h-10 w-10 shrink-0 items-center justify-center rounded-full
                                    ${state === "mine"
                                        ? "bg-primary/20 text-primary"
                                        : state === "reserved"
                                            ? "bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400"
                                            : state === "available"
                                                ? "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400"
                                                : "bg-muted text-muted-foreground"
                                    }
                                `}>
                                    {isSelecting ? (
                                        <Loader2 className="h-5 w-5 animate-spin" />
                                    ) : state === "mine" ? (
                                        <CheckCircle2 className="h-5 w-5" />
                                    ) : state === "reserved" ? (
                                        <Clock className="h-5 w-5" />
                                    ) : state === "available" ? (
                                        <CheckCircle2 className="h-5 w-5" />
                                    ) : (
                                        <XCircle className="h-5 w-5" />
                                    )}
                                </div>

                                {/* Time Info */}
                                <div className="flex-1 min-w-0">
                                    <p className={`text-sm font-semibold tabular-nums ${state === "unavailable" ? "text-muted-foreground" : "text-foreground"}`}>
                                        {slot.start} – {slot.end}
                                    </p>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        {state === "mine"
                                            ? "Selected by you — click to deselect"
                                            : state === "reserved"
                                                ? "Reserved by someone"
                                                : state === "available"
                                                    ? "Available — click to select"
                                                    : "Unavailable"}
                                    </p>
                                </div>

                                {/* Ring effect */}
                                {state === "mine" && (
                                    <span className="absolute inset-0 rounded-xl ring-2 ring-primary/30 animate-pulse pointer-events-none" />
                                )}
                                {state === "available" && (
                                    <span className="absolute inset-0 rounded-xl ring-1 ring-emerald-500/20 group-hover:ring-emerald-500/40 transition-all pointer-events-none" />
                                )}
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Legend */}
            <div className="flex flex-wrap items-center gap-4 mt-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Available
                </span>
                <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-primary" /> Your selection
                </span>
                <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Reserved
                </span>
                {mySelections.size > 0 && (
                    <span className="ml-auto text-primary font-medium">
                        {mySelections.size} slot{mySelections.size > 1 ? "s" : ""} selected total
                    </span>
                )}
            </div>
        </div>
    );
}
