import {
    Box,
    Flex,
    Heading,
    HStack,
    Select,
    Input,
    Button,
    Text,
    Badge,
    Table,
    Thead,
    Tbody,
    Tr,
    Th,
    Td,
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Spinner,
    useToast,
    CloseButton,
    VStack,
    Grid,
    Textarea,
    SimpleGrid,
    Switch,
    FormControl,
    FormLabel,
    useBreakpointValue,
    Icon,
    Stack,
    Tabs,
    TabList,
    TabPanels,
    Tab,
    TabPanel,
} from "@chakra-ui/react";
import { useMemo, useState, useEffect, useCallback } from "react";
import {
    FaWhatsapp,
    FaDownload,
    FaCog,
    FaCheckCircle,
    FaVideo,
    FaChartPie,
    FaCalendarAlt,
    FaUsers,
    FaHistory,
    FaFileAlt,
    FaSyncAlt,
    FaNewspaper,
} from "react-icons/fa";
import AdminHeader from "../components/AdminHeader";
import OverviewAnalyticsTab from "../components/OverviewAnalyticsTab";
import UsersTab from "../components/UsersTab";
import ActivitiesTab from "../components/ActivitiesTab";
import ReportsTab from "../components/ReportsTab";
import BlogsTab from "../components/BlogsTab";
import ProtectedDocumentImage from "../components/ProtectedDocumentImage";
import SeoHead from "../../components/SeoHead";
import api from "../../services/api";
import { useLanguage } from "../../context/LanguageContext";

const PAGE_SIZE = 8;

const StatCard = ({ title, value, subtext, color = "brand.600" }) => (
    <Box
        bg="white"
        p={{ base: 4, md: 5 }}
        rounded="2xl"
        shadow="sm"
        border="1px solid"
        borderColor="gray.100"
    >
        <Text fontSize="xs" fontWeight="600" color="gray.500" textTransform="uppercase">
            {title}
        </Text>
        <Text fontSize={{ base: "xl", md: "2xl" }} fontWeight="800" color={color} mt={1}>
            {value}
        </Text>
        {subtext && (
            <Text fontSize="xs" color="gray.400" mt={0.5}>
                {subtext}
            </Text>
        )}
    </Box>
);

const statusColor = (status) => {
    if (status === "Approved") return "green";
    if (status === "Rejected") return "red";
    if (status === "Completed") return "purple";
    return "yellow";
};

const AdminDashboard = () => {
    const toast = useToast();
    const isMobile = useBreakpointValue({ base: true, lg: false });
    const { t } = useLanguage();

    const [tabIndex, setTabIndex] = useState(0);
    const [sessions, setSessions] = useState([]);
    const [overview, setOverview] = useState(null);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);

    const [statusFilter, setStatusFilter] = useState("All");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    const [selectedSession, setSelectedSession] = useState(null);

    // Reject modal
    const [isRejectOpen, setIsRejectOpen] = useState(false);
    const [rejectBookingId, setRejectBookingId] = useState(null);
    const [rejectReason, setRejectReason] = useState("");

    // Schedule / Approve modal
    const [isScheduleOpen, setIsScheduleOpen] = useState(false);
    const [selectedBookingId, setSelectedBookingId] = useState(null);
    const [scheduleData, setScheduleData] = useState({
        date: "",
        time: "",
        type: "Online",
        useCalendly: true,
        meetingLink: "",
        comment: "",
    });

    // Complete modal
    const [isCompleteOpen, setIsCompleteOpen] = useState(false);
    const [completeBookingId, setCompleteBookingId] = useState(null);
    const [sessionNotes, setSessionNotes] = useState("");

    // Settings modal
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [savingSettings, setSavingSettings] = useState(false);
    const [settingsForm, setSettingsForm] = useState({
        sessionFee: 2000,
        freeSlotsLimit: 10,
        freeOfferEnabled: true,
        calendlySchedulingUrl: "",
        whatsappNumber: "919898537396",
    });

    /* ================= FETCH ================= */
    const fetchAllData = useCallback(async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem("token");
            const headers = { Authorization: `Bearer ${token}` };

            const [bookingsRes, settingsRes, overviewRes, usersRes] = await Promise.all([
                api.get("/bookings", { headers }),
                api.get("/settings/public"),
                api.get("/admin/overview", { headers }),
                api.get("/admin/users", { headers }),
            ]);

            setSessions(bookingsRes.data.bookings || []);
            setOverview(overviewRes.data);
            setUsers(usersRes.data.users || []);

            if (settingsRes.data) {
                setSettingsForm({
                    sessionFee: settingsRes.data.sessionFee ?? 2000,
                    freeSlotsLimit: settingsRes.data.freeSlotsLimit ?? 10,
                    freeOfferEnabled: settingsRes.data.freeOfferEnabled ?? true,
                    calendlySchedulingUrl: settingsRes.data.calendlySchedulingUrl || "",
                    whatsappNumber: settingsRes.data.whatsappNumber || "919898537396",
                });
            }
        } catch {
            toast({ title: "Failed to load admin data", status: "error" });
        } finally {
            setLoading(false);
        }
    }, [toast]);

    useEffect(() => {
        fetchAllData();
    }, [fetchAllData]);

    const refreshOverviewAndUsers = async () => {
        try {
            const token = localStorage.getItem("token");
            const headers = { Authorization: `Bearer ${token}` };
            const [overviewRes, usersRes] = await Promise.all([
                api.get("/admin/overview", { headers }),
                api.get("/admin/users", { headers }),
            ]);
            setOverview(overviewRes.data);
            setUsers(usersRes.data.users || []);
        } catch {
            // silent refresh failure
        }
    };

    /* ================= STATS & FILTER ================= */
    const stats = useMemo(() => {
        const totalRevenue = sessions.reduce((sum, s) => {
            if (s.status !== "Rejected" && !s.isFree && s.payment?.amount) {
                return sum + Number(s.payment.amount);
            }
            return sum;
        }, 0);

        return {
            total: sessions.length,
            pending: sessions.filter((s) => s.status === "Pending").length,
            approved: sessions.filter((s) => s.status === "Approved").length,
            completed: sessions.filter((s) => s.status === "Completed").length,
            freeCount: sessions.filter((s) => s.isFree).length,
            revenue: totalRevenue,
        };
    }, [sessions]);

    const filteredData = useMemo(() => {
        const q = search.trim().toLowerCase();
        return sessions.filter((s) => {
            const matchStatus = statusFilter === "All" || s.status === statusFilter;
            const matchSearch =
                !q ||
                s.user?.name?.toLowerCase().includes(q) ||
                s.user?.email?.toLowerCase().includes(q) ||
                s.user?.mobileNumber?.includes(q) ||
                s.payment?.transactionId?.toLowerCase().includes(q);
            return matchStatus && matchSearch;
        });
    }, [sessions, statusFilter, search]);

    const totalPages = Math.max(1, Math.ceil(filteredData.length / PAGE_SIZE));
    const paginatedData = filteredData.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    useEffect(() => {
        setPage(1);
    }, [statusFilter, search]);

    /* ================= HELPERS ================= */
    const openWhatsAppNotify = (booking) => {
        const rawPhone = (booking.user?.mobileNumber || "").replace(/\D/g, "");
        if (!rawPhone) {
            return toast({ title: "Client mobile number not available", status: "warning" });
        }
        const phone = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;
        const name = booking.user?.name || "Client";

        let msg = `Namaste ${name}, this is Team Sarthi regarding your ${booking.issueType} counselling booking.`;

        if (booking.status === "Approved") {
            if (booking.counsellingMode === "Online" && !booking.scheduledDateTime) {
                msg = `Namaste ${name}! Your Sarthi online counselling booking is APPROVED ✅. Please log in to your Sarthi Dashboard and click "Pick Your Time Slot" to choose your convenient time and get your Google Meet link.`;
            } else if (booking.scheduledDateTime) {
                const when = new Date(booking.scheduledDateTime).toLocaleString("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short",
                });
                msg = `Namaste ${name}! Your Sarthi (${booking.counsellingMode}) counselling session is scheduled for ${when}.${booking.meetingLink ? ` Google Meet link: ${booking.meetingLink}` : ""}`;
            }
        } else if (booking.status === "Rejected") {
            msg = `Namaste ${name}, regarding your Sarthi booking: ${booking.adminComment || "please contact us for clarification."}`;
        }

        window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
    };

    const exportToCSV = () => {
        if (filteredData.length === 0) {
            return toast({ title: "No records to export", status: "info" });
        }

        const headers = [
            "Client Name",
            "Email",
            "Mobile",
            "City",
            "Issue Type",
            "Mode",
            "Status",
            "Fee Type",
            "Amount",
            "Transaction ID",
            "Booked On",
            "Scheduled On",
            "Meeting Link",
        ];

        const rows = filteredData.map((b) => [
            b.user?.name || "",
            b.user?.email || "",
            b.user?.mobileNumber || "",
            b.user?.city || "",
            b.issueType || "",
            b.counsellingMode || "",
            b.status || "",
            b.isFree ? "Free" : "Paid",
            b.isFree ? 0 : b.payment?.amount || 0,
            b.payment?.transactionId || "",
            b.createdAt ? new Date(b.createdAt).toLocaleString("en-IN") : "",
            b.scheduledDateTime ? new Date(b.scheduledDateTime).toLocaleString("en-IN") : "",
            b.meetingLink || "",
        ]);

        const csvContent = [headers, ...rows]
            .map((row) =>
                row.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(",")
            )
            .join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `sarthi-bookings-${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    /* ================= ACTIONS ================= */
    const openApproveModal = (booking) => {
        setSelectedBookingId(booking._id);
        setScheduleData({
            date: "",
            time: "",
            type: booking.counsellingMode || "Online",
            useCalendly: booking.counsellingMode === "Online",
            meetingLink: "",
            comment: "",
        });
        setIsScheduleOpen(true);
    };

    const handleScheduleConfirm = async () => {
        const isManualDateTime =
            scheduleData.type === "Offline" || !scheduleData.useCalendly;

        if (isManualDateTime && (!scheduleData.date || !scheduleData.time)) {
            return toast({
                title: "Please select date and time",
                status: "warning",
            });
        }

        try {
            setUpdatingId(selectedBookingId);
            const token = localStorage.getItem("token");

            const scheduledDateTime =
                isManualDateTime && scheduleData.date && scheduleData.time
                    ? new Date(`${scheduleData.date}T${scheduleData.time}`).toISOString()
                    : undefined;

            const payload = {
                status: "Approved",
                counsellingMode: scheduleData.type,
                adminComment: scheduleData.comment,
                ...(scheduledDateTime ? { scheduledDateTime } : {}),
                ...(!scheduleData.useCalendly && scheduleData.meetingLink
                    ? { meetingLink: scheduleData.meetingLink }
                    : {}),
            };

            const res = await api.put(`/bookings/${selectedBookingId}/status`, payload, {
                headers: { Authorization: `Bearer ${token}` },
            });

            const updated = res.data.booking;
            setSessions((prev) =>
                prev.map((s) => (s._id === selectedBookingId ? updated : s))
            );
            refreshOverviewAndUsers();

            toast({
                title: "Session Approved",
                description:
                    scheduleData.type === "Online" && scheduleData.useCalendly
                        ? "Client notified via email to pick their Calendly slot."
                        : "Client notified via email.",
                status: "success",
            });
            setIsScheduleOpen(false);
        } catch {
            toast({ title: "Failed to approve", status: "error" });
        } finally {
            setUpdatingId(null);
        }
    };

    const rejectBooking = async (id, reason) => {
        try {
            setUpdatingId(id);
            const token = localStorage.getItem("token");

            const res = await api.put(
                `/bookings/${id}/status`,
                { status: "Rejected", adminComment: reason },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            setSessions((prev) =>
                prev.map((s) => (s._id === id ? res.data.booking : s))
            );
            refreshOverviewAndUsers();

            toast({ title: "Session Rejected", status: "success" });
        } catch {
            toast({ title: "Failed to reject", status: "error" });
        } finally {
            setUpdatingId(null);
        }
    };

    const handleCompleteConfirm = async () => {
        try {
            setUpdatingId(completeBookingId);
            const token = localStorage.getItem("token");

            const res = await api.put(
                `/bookings/${completeBookingId}/status`,
                { status: "Completed", sessionNotes },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            setSessions((prev) =>
                prev.map((s) => (s._id === completeBookingId ? res.data.booking : s))
            );
            refreshOverviewAndUsers();

            toast({ title: "Marked as Completed", status: "success" });
            setIsCompleteOpen(false);
            setSessionNotes("");
        } catch {
            toast({ title: "Failed to update booking", status: "error" });
        } finally {
            setUpdatingId(null);
        }
    };

    const handleSaveSettings = async () => {
        try {
            setSavingSettings(true);
            const token = localStorage.getItem("token");
            await api.put("/settings", settingsForm, {
                headers: { Authorization: `Bearer ${token}` },
            });
            toast({ title: "Platform settings saved", status: "success" });
            setIsSettingsOpen(false);
        } catch {
            toast({ title: "Failed to update settings", status: "error" });
        } finally {
            setSavingSettings(false);
        }
    };

    return (
        <Flex minH="100vh" bg="#F6FAF9" direction="column">
            <SeoHead title="Admin Control Center — Sarthi" noIndex />
            <AdminHeader onOpenSettings={() => setIsSettingsOpen(true)} />

            <Box flex="1" maxW="7xl" w="full" mx="auto" p={{ base: 4, md: 8 }}>
                <Flex
                    direction={{ base: "column", sm: "row" }}
                    justify="space-between"
                    align={{ base: "start", sm: "center" }}
                    gap={3}
                    mb={5}
                >
                    <Box>
                        <Heading size={{ base: "md", md: "lg" }} color="gray.800">
                            {t("adminControlCenter")}
                        </Heading>
                        <Text fontSize="sm" color="gray.500">
                            {t("adminControlSub")}
                        </Text>
                    </Box>

                    <HStack>
                        <Button
                            size="sm"
                            variant="outline"
                            bg="white"
                            rounded="full"
                            leftIcon={<Icon as={FaSyncAlt} />}
                            isLoading={loading}
                            onClick={fetchAllData}
                        >
                            {t("refresh")}
                        </Button>
                        <Button
                            size="sm"
                            variant="outline"
                            bg="white"
                            rounded="full"
                            leftIcon={<Icon as={FaCog} />}
                            onClick={() => setIsSettingsOpen(true)}
                            display={{ base: "flex", md: "none" }}
                        >
                            {t("settings")}
                        </Button>
                    </HStack>
                </Flex>

                <Tabs
                    index={tabIndex}
                    onChange={(idx) => setTabIndex(idx)}
                    variant="unstyled"
                    isLazy
                >
                    <Box
                        overflowX="auto"
                        pb={2}
                        mb={5}
                        sx={{
                            "&::-webkit-scrollbar": { display: "none" },
                            scrollbarWidth: "none",
                        }}
                    >
                        <TabList
                            bg="white"
                            p={1.5}
                            rounded="2xl"
                            shadow="sm"
                            border="1px solid"
                            borderColor="gray.100"
                            display="inline-flex"
                            minW={{ base: "max-content", md: "full" }}
                            gap={1.5}
                        >
                            <AdminTab icon={FaChartPie} label={t("tabOverview")} />
                            <AdminTab
                                icon={FaCalendarAlt}
                                label={t("tabSessions")}
                                badge={stats.pending > 0 ? stats.pending : null}
                                badgeColor="orange"
                            />
                            <AdminTab
                                icon={FaUsers}
                                label={t("tabUsers")}
                                badge={users.length > 0 ? users.length : null}
                                badgeColor="teal"
                            />
                            <AdminTab icon={FaHistory} label={t("tabActivities")} />
                            <AdminTab icon={FaFileAlt} label={t("tabReports")} />
                            <AdminTab icon={FaNewspaper} label={t("tabBlogs")} />
                        </TabList>
                    </Box>

                    {loading && !overview ? (
                        <Flex justify="center" align="center" minH="300px">
                            <Spinner size="xl" color="brand.500" />
                        </Flex>
                    ) : (
                        <TabPanels>
                            {/* TAB 0: OVERVIEW & ANALYTICS */}
                            <TabPanel p={0}>
                                <OverviewAnalyticsTab
                                    overview={overview}
                                    sessions={sessions}
                                    onSwitchTab={(idx) => setTabIndex(idx)}
                                />
                            </TabPanel>

                            {/* TAB 1: SESSIONS MANAGEMENT */}
                            <TabPanel p={0}>
                                <VStack spacing={5} align="stretch">
                                    <Flex justify="space-between" align="center" wrap="wrap" gap={3}>
                                        <Heading size="md">{t("sessionRequests")} ({filteredData.length})</Heading>
                                        <Button
                                            size="sm"
                                            leftIcon={<Icon as={FaDownload} />}
                                            variant="primary"
                                            rounded="full"
                                            onClick={exportToCSV}
                                        >
                                            Export CSV
                                        </Button>
                                    </Flex>

                                    <SimpleGrid columns={{ base: 2, md: 5 }} spacing={4}>
                                        <StatCard title="Total" value={stats.total} />
                                        <StatCard title="Pending" value={stats.pending} color="orange.500" />
                                        <StatCard title="Approved" value={stats.approved} color="green.600" />
                                        <StatCard title="Completed" value={stats.completed} color="purple.600" />
                                        <StatCard
                                            title="Revenue"
                                            value={`₹${stats.revenue.toLocaleString("en-IN")}`}
                                            subtext={`${stats.freeCount} Free`}
                                            color="teal.600"
                                        />
                                    </SimpleGrid>

                                    <Stack
                                        direction={{ base: "column", sm: "row" }}
                                        gap={3}
                                        bg="white"
                                        p={4}
                                        rounded="2xl"
                                        shadow="sm"
                                        border="1px solid"
                                        borderColor="gray.100"
                                    >
                                        <Select
                                            maxW={{ base: "full", sm: "210px" }}
                                            value={statusFilter}
                                            onChange={(e) => setStatusFilter(e.target.value)}
                                        >
                                            <option value="All">All Statuses</option>
                                            <option value="Pending">Pending</option>
                                            <option value="Approved">Approved</option>
                                            <option value="Completed">Completed</option>
                                            <option value="Rejected">Rejected</option>
                                        </Select>

                                        <Input
                                            placeholder="Search by client name, email, mobile, or Transaction ID..."
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                        />
                                    </Stack>

                                    {paginatedData.length === 0 ? (
                                        <Box bg="white" p={10} rounded="2xl" textAlign="center" shadow="sm">
                                            <Text color="gray.500">No bookings match your filter.</Text>
                                        </Box>
                                    ) : isMobile ? (
                                        <VStack spacing={4} align="stretch">
                                            {paginatedData.map((r) => (
                                                <Box
                                                    key={r._id}
                                                    bg="white"
                                                    p={4}
                                                    rounded="2xl"
                                                    shadow="sm"
                                                    border="1px solid"
                                                    borderColor="gray.100"
                                                >
                                                    <Flex justify="space-between" align="start" mb={2}>
                                                        <Box>
                                                            <Text fontWeight="700" fontSize="md">{r.user?.name}</Text>
                                                            <Text fontSize="xs" color="gray.500">{r.user?.mobileNumber}</Text>
                                                        </Box>
                                                        <Badge px={2.5} py={0.5} rounded="full" colorScheme={statusColor(r.status)}>
                                                            {r.status}
                                                        </Badge>
                                                    </Flex>

                                                    <Text fontSize="xs" color="gray.600" mb={1}>
                                                        <strong>{r.issueType}</strong> • {r.counsellingMode} •{" "}
                                                        {r.isFree ? "Free" : `₹${r.payment?.amount || 0}`}
                                                    </Text>

                                                    <Text fontSize="xs" color="gray.500" mb={3}>
                                                        {r.scheduledDateTime
                                                            ? `Scheduled: ${new Date(r.scheduledDateTime).toLocaleString("en-IN")}`
                                                            : r.calendlyEventUri
                                                            ? "Slot booked via Calendly"
                                                            : `Booked: ${new Date(r.createdAt).toLocaleString("en-IN")}`}
                                                    </Text>

                                                    <Flex wrap="wrap" gap={2}>
                                                        <Button size="xs" variant="outline" rounded="full" onClick={() => setSelectedSession(r)}>
                                                            View
                                                        </Button>
                                                        <Button
                                                            size="xs"
                                                            colorScheme="whatsapp"
                                                            rounded="full"
                                                            leftIcon={<Icon as={FaWhatsapp} />}
                                                            onClick={() => openWhatsAppNotify(r)}
                                                        >
                                                            WhatsApp
                                                        </Button>
                                                        {r.status === "Pending" && (
                                                            <>
                                                                <Button size="xs" colorScheme="green" rounded="full" onClick={() => openApproveModal(r)}>
                                                                    Approve
                                                                </Button>
                                                                <Button
                                                                    size="xs"
                                                                    colorScheme="red"
                                                                    variant="outline"
                                                                    rounded="full"
                                                                    onClick={() => {
                                                                        setRejectBookingId(r._id);
                                                                        setRejectReason("");
                                                                        setIsRejectOpen(true);
                                                                    }}
                                                                >
                                                                    Reject
                                                                </Button>
                                                            </>
                                                        )}
                                                        {r.status === "Approved" && (
                                                            <Button
                                                                size="xs"
                                                                colorScheme="purple"
                                                                rounded="full"
                                                                leftIcon={<Icon as={FaCheckCircle} />}
                                                                onClick={() => {
                                                                    setCompleteBookingId(r._id);
                                                                    setSessionNotes(r.sessionNotes || "");
                                                                    setIsCompleteOpen(true);
                                                                }}
                                                            >
                                                                Complete
                                                            </Button>
                                                        )}
                                                    </Flex>
                                                </Box>
                                            ))}
                                        </VStack>
                                    ) : (
                                        <Box bg="white" rounded="2xl" shadow="sm" border="1px solid" borderColor="gray.100" overflowX="auto">
                                            <Table variant="simple">
                                                <Thead bg="gray.50">
                                                    <Tr>
                                                        <Th>Client</Th>
                                                        <Th>Date / Scheduled</Th>
                                                        <Th>Mode & Fee</Th>
                                                        <Th>Status</Th>
                                                        <Th>Actions</Th>
                                                    </Tr>
                                                </Thead>
                                                <Tbody>
                                                    {paginatedData.map((r) => (
                                                        <Tr key={r._id} _hover={{ bg: "gray.50" }}>
                                                            <Td>
                                                                <Text fontWeight="600" fontSize="sm">{r.user?.name}</Text>
                                                                <Text fontSize="xs" color="gray.500">{r.user?.mobileNumber}</Text>
                                                            </Td>
                                                            <Td>
                                                                {r.scheduledDateTime ? (
                                                                    <>
                                                                        <Text fontSize="sm" fontWeight="600" color="brand.700">
                                                                            {new Date(r.scheduledDateTime).toLocaleString("en-IN", {
                                                                                dateStyle: "medium",
                                                                                timeStyle: "short",
                                                                            })}
                                                                        </Text>
                                                                        <Text fontSize="xs" color="gray.400">Scheduled Slot</Text>
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <Text fontSize="sm">
                                                                            {new Date(r.createdAt).toLocaleDateString("en-IN")}
                                                                        </Text>
                                                                        <Text fontSize="xs" color={r.calendlyEventUri ? "green.600" : "gray.400"}>
                                                                            {r.status === "Approved" && r.counsellingMode === "Online"
                                                                                ? r.calendlyEventUri
                                                                                    ? "Booked via Calendly"
                                                                                    : "Awaiting Calendly slot"
                                                                                : "Requested date"}
                                                                        </Text>
                                                                    </>
                                                                )}
                                                            </Td>
                                                            <Td>
                                                                <Text fontSize="sm" fontWeight="600">{r.counsellingMode}</Text>
                                                                <Text fontSize="xs" color={r.isFree ? "green.600" : "gray.600"}>
                                                                    {r.isFree ? "Free Offer" : `₹${r.payment?.amount || 0}`}
                                                                </Text>
                                                            </Td>
                                                            <Td>
                                                                <Badge px={3} py={1} rounded="full" colorScheme={statusColor(r.status)}>
                                                                    {r.status}
                                                                </Badge>
                                                            </Td>
                                                            <Td>
                                                                <HStack spacing={1.5} wrap="wrap">
                                                                    <Button size="xs" rounded="full" onClick={() => setSelectedSession(r)}>
                                                                        View
                                                                    </Button>

                                                                    <Button
                                                                        size="xs"
                                                                        colorScheme="whatsapp"
                                                                        rounded="full"
                                                                        leftIcon={<Icon as={FaWhatsapp} />}
                                                                        onClick={() => openWhatsAppNotify(r)}
                                                                    >
                                                                        Notify
                                                                    </Button>

                                                                    {r.status === "Pending" && (
                                                                        <>
                                                                            <Button
                                                                                size="xs"
                                                                                colorScheme="green"
                                                                                rounded="full"
                                                                                onClick={() => openApproveModal(r)}
                                                                            >
                                                                                Approve
                                                                            </Button>

                                                                            <Button
                                                                                size="xs"
                                                                                colorScheme="red"
                                                                                variant="outline"
                                                                                rounded="full"
                                                                                onClick={() => {
                                                                                    setRejectBookingId(r._id);
                                                                                    setRejectReason("");
                                                                                    setIsRejectOpen(true);
                                                                                }}
                                                                            >
                                                                                Reject
                                                                            </Button>
                                                                        </>
                                                                    )}

                                                                    {r.status === "Approved" && (
                                                                        <Button
                                                                            size="xs"
                                                                            colorScheme="purple"
                                                                            rounded="full"
                                                                            onClick={() => {
                                                                                setCompleteBookingId(r._id);
                                                                                setSessionNotes(r.sessionNotes || "");
                                                                                setIsCompleteOpen(true);
                                                                            }}
                                                                        >
                                                                            Complete
                                                                        </Button>
                                                                    )}
                                                                </HStack>
                                                            </Td>
                                                        </Tr>
                                                    ))}
                                                </Tbody>
                                            </Table>
                                        </Box>
                                    )}

                                    {filteredData.length > PAGE_SIZE && (
                                        <Flex justify="space-between" align="center" px={2}>
                                            <Button
                                                size="sm"
                                                rounded="full"
                                                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                                                isDisabled={page === 1}
                                            >
                                                Previous
                                            </Button>

                                            <Text fontSize="sm" color="gray.600" fontWeight="600">
                                                Page {page} of {totalPages}
                                            </Text>

                                            <Button
                                                size="sm"
                                                rounded="full"
                                                onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                                                isDisabled={page === totalPages}
                                            >
                                                Next
                                            </Button>
                                        </Flex>
                                    )}
                                </VStack>
                            </TabPanel>

                            {/* TAB 2: USERS */}
                            <TabPanel p={0}>
                                <UsersTab users={users} onRefreshUsers={refreshOverviewAndUsers} />
                            </TabPanel>

                            {/* TAB 3: ACTIVITIES */}
                            <TabPanel p={0}>
                                <ActivitiesTab activities={overview?.activities || []} />
                            </TabPanel>

                            {/* TAB 4: REPORTS */}
                            <TabPanel p={0}>
                                <ReportsTab sessions={sessions} users={users} />
                            </TabPanel>

                            {/* TAB 5: BLOGS */}
                            <TabPanel p={0}>
                                <BlogsTab />
                            </TabPanel>
                        </TabPanels>
                    )}
                </Tabs>
            </Box>

            {/* ================= FULL DETAILS MODAL ================= */}
            <Modal
                isOpen={Boolean(selectedSession)}
                onClose={() => setSelectedSession(null)}
                size={{ base: "full", md: "3xl" }}
                scrollBehavior="inside"
            >
                <ModalOverlay backdropFilter="blur(4px)" />
                <ModalContent rounded={{ base: "none", md: "2xl" }}>
                    <Flex
                        px={{ base: 4, md: 6 }}
                        py={4}
                        justify="space-between"
                        align="center"
                        borderBottom="1px solid #eee"
                        bg="white"
                    >
                        <Heading size="md">Session Details</Heading>
                        <CloseButton onClick={() => setSelectedSession(null)} />
                    </Flex>

                    <ModalBody bg="gray.50" py={6} px={{ base: 4, md: 6 }}>
                        {selectedSession && (
                            <VStack spacing={5} align="stretch">
                                <Box bg="white" p={5} rounded="xl" shadow="sm">
                                    <Heading size="sm" mb={3} color="brand.600">
                                        Client Information
                                    </Heading>
                                    <Grid templateColumns={{ base: "1fr", sm: "130px 1fr" }} gap={2} fontSize="sm">
                                        <Text fontWeight="600" color="gray.600">Name:</Text>
                                        <Text>{selectedSession.user?.name}</Text>

                                        <Text fontWeight="600" color="gray.600">Mobile:</Text>
                                        <Text>{selectedSession.user?.mobileNumber}</Text>

                                        <Text fontWeight="600" color="gray.600">Email:</Text>
                                        <Text wordBreak="break-word">{selectedSession.user?.email}</Text>

                                        <Text fontWeight="600" color="gray.600">Religion / Caste:</Text>
                                        <Text>{selectedSession.religion} / {selectedSession.caste}</Text>

                                        <Text fontWeight="600" color="gray.600">Address:</Text>
                                        <Text>
                                            {selectedSession.user?.address}, {selectedSession.user?.city} -{" "}
                                            {selectedSession.user?.pincode}
                                        </Text>
                                    </Grid>
                                </Box>

                                <Box bg="white" p={5} rounded="xl" shadow="sm">
                                    <Heading size="sm" mb={3} color="brand.600">
                                        Identity Proof
                                    </Heading>
                                    <Grid templateColumns={{ base: "1fr", sm: "130px 1fr" }} gap={2} fontSize="sm">
                                        <Text fontWeight="600" color="gray.600">Type / No:</Text>
                                        <Text>
                                            {selectedSession.identityProofType} — {selectedSession.identityProofNumber}
                                        </Text>
                                    </Grid>
                                    {selectedSession.identityProofImage && (
                                        <Box mt={3}>
                                            <ProtectedDocumentImage
                                                bookingId={selectedSession._id}
                                                type="identity"
                                                alt="Identity Proof"
                                            />
                                        </Box>
                                    )}
                                </Box>

                                <Box bg="white" p={5} rounded="xl" shadow="sm">
                                    <Heading size="sm" mb={3} color="brand.600">
                                        Session & Schedule Details
                                    </Heading>
                                    <Grid templateColumns={{ base: "1fr", sm: "140px 1fr" }} gap={2} fontSize="sm">
                                        <Text fontWeight="600" color="gray.600">Issue:</Text>
                                        <Text>{selectedSession.issueType} (Since: {selectedSession.issueSince})</Text>

                                        {selectedSession.partnerDetails && (
                                            <>
                                                <Text fontWeight="600" color="gray.600">Partner:</Text>
                                                <Text>
                                                    {selectedSession.partnerDetails.name} ({selectedSession.partnerDetails.age} yrs)
                                                </Text>
                                            </>
                                        )}

                                        <Text fontWeight="600" color="gray.600">Notes:</Text>
                                        <Text whiteSpace="pre-wrap">
                                            {selectedSession.additionalNote || "None provided"}
                                        </Text>

                                        <Text fontWeight="600" color="gray.600">Mode & Status:</Text>
                                        <HStack>
                                            <Text>{selectedSession.counsellingMode}</Text>
                                            <Badge colorScheme={statusColor(selectedSession.status)}>
                                                {selectedSession.status}
                                            </Badge>
                                        </HStack>

                                        {selectedSession.scheduledDateTime && (
                                            <>
                                                <Text fontWeight="600" color="gray.600">Scheduled Time:</Text>
                                                <Text fontWeight="600" color="brand.700">
                                                    {new Date(selectedSession.scheduledDateTime).toLocaleString("en-IN")}
                                                </Text>
                                            </>
                                        )}

                                        {selectedSession.status === "Approved" && selectedSession.meetingLink && (
                                            <>
                                                <Text fontWeight="600" color="gray.600">Meeting Link:</Text>
                                                <Button
                                                    as="a"
                                                    href={selectedSession.meetingLink}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    size="xs"
                                                    colorScheme="green"
                                                    w="fit-content"
                                                    leftIcon={<Icon as={FaVideo} />}
                                                >
                                                    Open Meet Link
                                                </Button>
                                            </>
                                        )}

                                        {selectedSession.adminComment && (
                                            <>
                                                <Text fontWeight="600" color="gray.600">Admin Note:</Text>
                                                <Text>{selectedSession.adminComment}</Text>
                                            </>
                                        )}

                                        {selectedSession.sessionNotes && (
                                            <>
                                                <Text fontWeight="600" color="gray.600">Counsellor Notes:</Text>
                                                <Text whiteSpace="pre-wrap">{selectedSession.sessionNotes}</Text>
                                            </>
                                        )}

                                        {selectedSession.feedback?.rating && (
                                            <>
                                                <Text fontWeight="600" color="gray.600">Client Feedback:</Text>
                                                <Box>
                                                    <Text fontWeight="700" color="#D97706">
                                                        ⭐ {selectedSession.feedback.rating}/5
                                                    </Text>
                                                    {selectedSession.feedback.comment && (
                                                        <Text fontSize="xs" color="gray.600" mt={0.5}>
                                                            {selectedSession.feedback.comment}
                                                        </Text>
                                                    )}
                                                </Box>
                                            </>
                                        )}
                                    </Grid>
                                </Box>

                                <Box bg="white" p={5} rounded="xl" shadow="sm">
                                    <Heading size="sm" mb={3} color="brand.600">
                                        Payment Details
                                    </Heading>
                                    <Grid templateColumns={{ base: "1fr", sm: "140px 1fr" }} gap={2} fontSize="sm">
                                        <Text fontWeight="600" color="gray.600">Amount:</Text>
                                        <Text fontWeight="700" color="green.600">
                                            {selectedSession.isFree
                                                ? "Free Session 🎁"
                                                : `₹${selectedSession.payment?.amount || 0}`}
                                        </Text>
                                        {!selectedSession.isFree && (
                                            <>
                                                <Text fontWeight="600" color="gray.600">Transaction ID:</Text>
                                                <Text>{selectedSession.payment?.transactionId || "-"}</Text>
                                            </>
                                        )}
                                    </Grid>
                                    {selectedSession.payment?.paymentScreenshot && (
                                        <Box mt={3}>
                                            <ProtectedDocumentImage
                                                bookingId={selectedSession._id}
                                                type="payment"
                                                alt="Payment Screenshot"
                                            />
                                        </Box>
                                    )}
                                </Box>
                            </VStack>
                        )}
                    </ModalBody>
                </ModalContent>
            </Modal>

            {/* ================= APPROVE / SCHEDULE MODAL ================= */}
            <Modal isOpen={isScheduleOpen} onClose={() => setIsScheduleOpen(false)} isCentered>
                <ModalOverlay backdropFilter="blur(4px)" />
                <ModalContent rounded="2xl" mx={4}>
                    <ModalHeader>Approve Booking</ModalHeader>
                    <CloseButton position="absolute" right="12px" top="12px" onClick={() => setIsScheduleOpen(false)} />

                    <ModalBody pb={4}>
                        <VStack spacing={4} align="stretch">
                            <FormControl>
                                <FormLabel fontSize="sm" fontWeight="600">Session Mode</FormLabel>
                                <Select
                                    value={scheduleData.type}
                                    onChange={(e) =>
                                        setScheduleData({
                                            ...scheduleData,
                                            type: e.target.value,
                                            useCalendly: e.target.value === "Online",
                                        })
                                    }
                                >
                                    <option value="Online">Online (Google Meet / Calendly)</option>
                                    <option value="Offline">Offline (Navsari Office)</option>
                                </Select>
                            </FormControl>

                            {scheduleData.type === "Online" && (
                                <FormControl display="flex" alignItems="center" justifyContent="space-between" bg="teal.50" p={3} rounded="xl">
                                    <Box pr={3}>
                                        <FormLabel mb={0} fontSize="sm" fontWeight="600">
                                            Let user pick slot via Calendly
                                        </FormLabel>
                                        <Text fontSize="xs" color="gray.600">
                                            Client chooses their time on your calendar & gets Google Meet automatically.
                                        </Text>
                                    </Box>
                                    <Switch
                                        colorScheme="teal"
                                        isChecked={scheduleData.useCalendly}
                                        onChange={(e) =>
                                            setScheduleData({ ...scheduleData, useCalendly: e.target.checked })
                                        }
                                    />
                                </FormControl>
                            )}

                            {(scheduleData.type === "Offline" || !scheduleData.useCalendly) && (
                                <>
                                    <SimpleGrid columns={2} spacing={3}>
                                        <FormControl isRequired>
                                            <FormLabel fontSize="sm" fontWeight="600">Date</FormLabel>
                                            <Input
                                                type="date"
                                                value={scheduleData.date}
                                                onChange={(e) =>
                                                    setScheduleData({ ...scheduleData, date: e.target.value })
                                                }
                                            />
                                        </FormControl>
                                        <FormControl isRequired>
                                            <FormLabel fontSize="sm" fontWeight="600">Time</FormLabel>
                                            <Input
                                                type="time"
                                                value={scheduleData.time}
                                                onChange={(e) =>
                                                    setScheduleData({ ...scheduleData, time: e.target.value })
                                                }
                                            />
                                        </FormControl>
                                    </SimpleGrid>

                                    {scheduleData.type === "Online" && (
                                        <FormControl>
                                            <FormLabel fontSize="sm" fontWeight="600">Manual Meeting Link (Optional)</FormLabel>
                                            <Input
                                                placeholder="https://meet.google.com/..."
                                                value={scheduleData.meetingLink}
                                                onChange={(e) =>
                                                    setScheduleData({ ...scheduleData, meetingLink: e.target.value })
                                                }
                                            />
                                        </FormControl>
                                    )}
                                </>
                            )}

                            <FormControl>
                                <FormLabel fontSize="sm" fontWeight="600">Admin Note (Optional)</FormLabel>
                                <Input
                                    placeholder="Any instructions for the client..."
                                    value={scheduleData.comment}
                                    onChange={(e) =>
                                        setScheduleData({ ...scheduleData, comment: e.target.value })
                                    }
                                />
                            </FormControl>
                        </VStack>
                    </ModalBody>

                    <ModalFooter>
                        <Button mr={3} rounded="full" onClick={() => setIsScheduleOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            colorScheme="green"
                            rounded="full"
                            isLoading={updatingId === selectedBookingId}
                            onClick={handleScheduleConfirm}
                        >
                            Confirm & Approve
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>

            {/* ================= REJECT MODAL ================= */}
            <Modal isOpen={isRejectOpen} onClose={() => setIsRejectOpen(false)} isCentered>
                <ModalOverlay backdropFilter="blur(4px)" />
                <ModalContent rounded="2xl" mx={4}>
                    <ModalHeader>Reject Session</ModalHeader>
                    <CloseButton position="absolute" right="12px" top="12px" onClick={() => setIsRejectOpen(false)} />
                    <ModalBody>
                        <VStack align="stretch" spacing={3}>
                            <Text fontSize="sm" fontWeight="600">Reason for rejection *</Text>
                            <Textarea
                                rounded="xl"
                                placeholder="e.g. Payment screenshot unclear or incomplete details..."
                                value={rejectReason}
                                onChange={(e) => setRejectReason(e.target.value)}
                            />
                        </VStack>
                    </ModalBody>
                    <ModalFooter>
                        <Button mr={3} rounded="full" onClick={() => setIsRejectOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            colorScheme="red"
                            rounded="full"
                            isLoading={updatingId === rejectBookingId}
                            onClick={async () => {
                                if (!rejectReason.trim()) {
                                    return toast({ title: "Reason is required", status: "error" });
                                }
                                await rejectBooking(rejectBookingId, rejectReason);
                                setIsRejectOpen(false);
                            }}
                        >
                            Confirm Reject
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>

            {/* ================= COMPLETE SESSION MODAL ================= */}
            <Modal isOpen={isCompleteOpen} onClose={() => setIsCompleteOpen(false)} isCentered>
                <ModalOverlay backdropFilter="blur(4px)" />
                <ModalContent rounded="2xl" mx={4}>
                    <ModalHeader>Mark Session Completed</ModalHeader>
                    <CloseButton position="absolute" right="12px" top="12px" onClick={() => setIsCompleteOpen(false)} />
                    <ModalBody>
                        <VStack align="stretch" spacing={3}>
                            <Text fontSize="sm" color="gray.600">
                                Add optional private counsellor notes for future follow-ups:
                            </Text>
                            <Textarea
                                rounded="xl"
                                rows={4}
                                placeholder="Session summary / follow-up notes (only visible to Admin)..."
                                value={sessionNotes}
                                onChange={(e) => setSessionNotes(e.target.value)}
                            />
                        </VStack>
                    </ModalBody>
                    <ModalFooter>
                        <Button mr={3} rounded="full" onClick={() => setIsCompleteOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            colorScheme="purple"
                            rounded="full"
                            isLoading={updatingId === completeBookingId}
                            onClick={handleCompleteConfirm}
                        >
                            Mark Completed
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>

            {/* ================= PLATFORM SETTINGS MODAL ================= */}
            <Modal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} isCentered size="md">
                <ModalOverlay backdropFilter="blur(4px)" />
                <ModalContent rounded="2xl" mx={4}>
                    <ModalHeader>Platform Settings</ModalHeader>
                    <CloseButton position="absolute" right="12px" top="12px" onClick={() => setIsSettingsOpen(false)} />
                    <ModalBody>
                        <VStack spacing={4}>
                            <SimpleGrid columns={2} spacing={4} w="full">
                                <FormControl>
                                    <FormLabel fontSize="sm" fontWeight="600">Session Fee (₹)</FormLabel>
                                    <Input
                                        type="number"
                                        value={settingsForm.sessionFee}
                                        onChange={(e) =>
                                            setSettingsForm({ ...settingsForm, sessionFee: Number(e.target.value) })
                                        }
                                    />
                                </FormControl>
                                <FormControl>
                                    <FormLabel fontSize="sm" fontWeight="600">Free Slots Limit</FormLabel>
                                    <Input
                                        type="number"
                                        value={settingsForm.freeSlotsLimit}
                                        onChange={(e) =>
                                            setSettingsForm({ ...settingsForm, freeSlotsLimit: Number(e.target.value) })
                                        }
                                    />
                                </FormControl>
                            </SimpleGrid>

                            <FormControl display="flex" alignItems="center" justifyContent="space-between">
                                <FormLabel mb={0} fontSize="sm" fontWeight="600">
                                    Enable First-Session Free Offer
                                </FormLabel>
                                <Switch
                                    colorScheme="teal"
                                    isChecked={settingsForm.freeOfferEnabled}
                                    onChange={(e) =>
                                        setSettingsForm({ ...settingsForm, freeOfferEnabled: e.target.checked })
                                    }
                                />
                            </FormControl>

                            <FormControl>
                                <FormLabel fontSize="sm" fontWeight="600">Calendly Event Scheduling URL</FormLabel>
                                <Input
                                    placeholder="https://calendly.com/your-handle/counselling"
                                    value={settingsForm.calendlySchedulingUrl}
                                    onChange={(e) =>
                                        setSettingsForm({ ...settingsForm, calendlySchedulingUrl: e.target.value })
                                    }
                                />
                            </FormControl>

                            <FormControl>
                                <FormLabel fontSize="sm" fontWeight="600">WhatsApp Number (with 91)</FormLabel>
                                <Input
                                    placeholder="919898537396"
                                    value={settingsForm.whatsappNumber}
                                    onChange={(e) =>
                                        setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                                    }
                                />
                            </FormControl>
                        </VStack>
                    </ModalBody>
                    <ModalFooter>
                        <Button mr={3} rounded="full" onClick={() => setIsSettingsOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            variant="primary"
                            rounded="full"
                            isLoading={savingSettings}
                            onClick={handleSaveSettings}
                        >
                            Save Settings
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </Flex>
    );
};

const AdminTab = ({ icon, label, badge, badgeColor = "teal" }) => (
    <Tab
        px={{ base: 3.5, md: 5 }}
        py={2.5}
        rounded="xl"
        fontSize="sm"
        fontWeight="600"
        color="gray.600"
        flex={{ md: "1" }}
        _selected={{
            bg: "brand.600",
            color: "white",
            boxShadow: "0 4px 12px rgba(13, 148, 136, 0.25)",
        }}
        transition="all 0.2s ease"
    >
        <HStack spacing={2} justify="center">
            <Icon as={icon} boxSize={3.5} />
            <Text>{label}</Text>
            {badge !== null && badge !== undefined && (
                <Badge
                    colorScheme={badgeColor}
                    rounded="full"
                    fontSize="10px"
                    px={2}
                >
                    {badge}
                </Badge>
            )}
        </HStack>
    </Tab>
);

export default AdminDashboard;
