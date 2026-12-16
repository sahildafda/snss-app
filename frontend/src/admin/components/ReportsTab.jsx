import {
    Box,
    Heading,
    Text,
    VStack,
    HStack,
    SimpleGrid,
    Button,
    Input,
    FormControl,
    FormLabel,
    Table,
    Thead,
    Tbody,
    Tr,
    Th,
    Td,
    Badge,
    Flex,
    Icon,
    Stack,
    useToast,
} from "@chakra-ui/react";
import { useMemo, useState } from "react";
import { FaFilePdf } from "react-icons/fa";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { useLanguage } from "../../context/LanguageContext";

const formatAmountPDF = (val) => `Rs. ${Number(val || 0).toLocaleString("en-IN")}`;

const createSarthiPdf = ({ title, periodLabel, landscape = false }) => {
    const doc = new jsPDF({
        orientation: landscape ? "landscape" : "portrait",
        unit: "mm",
        format: "a4",
    });

    const pageWidth = doc.internal.pageSize.getWidth();

    // Header Banner
    doc.setFillColor(15, 118, 110); // #0F766E
    doc.rect(0, 0, pageWidth, 28, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("Sarthi", 14, 12);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.text("Sambandho na Sangharsh no Sarthi  |  Counselling Management Report", 14, 18);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(title, pageWidth - 14, 12, { align: "right" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.text(`Period: ${periodLabel}`, pageWidth - 14, 18, { align: "right" });
    doc.text(
        `Generated: ${new Date().toLocaleString("en-IN")}`,
        pageWidth - 14,
        23,
        { align: "right" }
    );

    return doc;
};

const addPdfFooters = (doc) => {
    const pageCount = doc.internal.getNumberOfPages();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    for (let i = 1; i <= pageCount; i += 1) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(120, 130, 145);
        doc.text(
            `Sarthi Confidential Report  •  Page ${i} of ${pageCount}`,
            pageWidth / 2,
            pageHeight - 8,
            { align: "center" }
        );
    }
};

const ReportsTab = ({ sessions, users }) => {
    const toast = useToast();
    const { t } = useLanguage();
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    const periodLabel =
        fromDate || toDate
            ? `${fromDate || "Start"} to ${toDate || "Today"}`
            : "All Time";

    const applyPreset = (days) => {
        if (!days) {
            setFromDate("");
            setToDate("");
            return;
        }
        const end = new Date();
        const start = new Date();
        if (days === "month") {
            start.setDate(1);
        } else {
            start.setDate(end.getDate() - days);
        }
        setFromDate(start.toISOString().slice(0, 10));
        setToDate(end.toISOString().slice(0, 10));
    };

    const filteredBookings = useMemo(() => {
        return (sessions || []).filter((s) => {
            const d = new Date(s.createdAt);
            if (fromDate && d < new Date(`${fromDate}T00:00:00`)) return false;
            if (toDate && d > new Date(`${toDate}T23:59:59`)) return false;
            return true;
        });
    }, [sessions, fromDate, toDate]);

    const filteredUsers = useMemo(() => {
        return (users || []).filter((u) => {
            const d = new Date(u.createdAt);
            if (fromDate && d < new Date(`${fromDate}T00:00:00`)) return false;
            if (toDate && d > new Date(`${toDate}T23:59:59`)) return false;
            return true;
        });
    }, [users, fromDate, toDate]);

    const reportMetrics = useMemo(() => {
        const revenue = filteredBookings.reduce((sum, b) => {
            if (b.status !== "Rejected" && !b.isFree && b.payment?.amount) {
                return sum + Number(b.payment.amount);
            }
            return sum;
        }, 0);

        const issueMap = {};
        filteredBookings.forEach((b) => {
            const key = b.issueType || "Other";
            if (!issueMap[key]) {
                issueMap[key] = { count: 0, online: 0, offline: 0, revenue: 0 };
            }
            issueMap[key].count += 1;
            if (b.counsellingMode === "Online") issueMap[key].online += 1;
            else issueMap[key].offline += 1;

            if (b.status !== "Rejected" && !b.isFree && b.payment?.amount) {
                issueMap[key].revenue += Number(b.payment.amount);
            }
        });

        return {
            totalBookings: filteredBookings.length,
            completed: filteredBookings.filter((b) => b.status === "Completed").length,
            approved: filteredBookings.filter((b) => b.status === "Approved").length,
            pending: filteredBookings.filter((b) => b.status === "Pending").length,
            rejected: filteredBookings.filter((b) => b.status === "Rejected").length,
            freeCount: filteredBookings.filter((b) => b.isFree).length,
            paidCount: filteredBookings.filter((b) => !b.isFree && b.status !== "Rejected").length,
            newUsers: filteredUsers.length,
            revenue,
            issueRows: Object.entries(issueMap).map(([issue, vals]) => ({ issue, ...vals })),
        };
    }, [filteredBookings, filteredUsers]);

    const downloadExecutivePdf = () => {
        const doc = createSarthiPdf({
            title: "Executive Summary Report",
            periodLabel,
        });

        doc.setTextColor(30, 41, 59);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.text("1. Key Performance Summary", 14, 38);

        autoTable(doc, {
            startY: 42,
            head: [["Metric", "Value"]],
            body: [
                ["Total Revenue Collected", formatAmountPDF(reportMetrics.revenue)],
                ["Total Bookings", String(reportMetrics.totalBookings)],
                ["Paid Sessions", String(reportMetrics.paidCount)],
                ["Free Intro Sessions", String(reportMetrics.freeCount)],
                ["Approved (Upcoming)", String(reportMetrics.approved)],
                ["Completed Sessions", String(reportMetrics.completed)],
                ["Pending Review", String(reportMetrics.pending)],
                ["Rejected Requests", String(reportMetrics.rejected)],
                ["New Registered Clients", String(reportMetrics.newUsers)],
            ],
            theme: "grid",
            headStyles: { fillColor: [13, 148, 136] },
            styles: { fontSize: 9.5, cellPadding: 3 },
        });

        const afterSummaryY = doc.lastAutoTable.finalY + 10;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.text("2. Category-Wise Breakdown", 14, afterSummaryY);

        autoTable(doc, {
            startY: afterSummaryY + 4,
            head: [["Issue Category", "Total", "Online", "Offline", "Revenue"]],
            body:
                reportMetrics.issueRows.length > 0
                    ? [
                          ...reportMetrics.issueRows.map((r) => [
                              r.issue,
                              r.count,
                              r.online,
                              r.offline,
                              formatAmountPDF(r.revenue),
                          ]),
                          [
                              "TOTAL",
                              reportMetrics.totalBookings,
                              filteredBookings.filter((b) => b.counsellingMode === "Online").length,
                              filteredBookings.filter((b) => b.counsellingMode === "Offline").length,
                              formatAmountPDF(reportMetrics.revenue),
                          ],
                      ]
                    : [["No bookings in this period", "-", "-", "-", "-"]],
            theme: "striped",
            headStyles: { fillColor: [15, 118, 110] },
            styles: { fontSize: 9.5, cellPadding: 3 },
        });

        addPdfFooters(doc);
        doc.save(`sarthi-executive-report-${fromDate || "all"}-to-${toDate || "now"}.pdf`);
        toast({ title: "Executive PDF downloaded", status: "success" });
    };

    const downloadBookingsPdf = () => {
        if (filteredBookings.length === 0) {
            return toast({ title: "No bookings in selected date range", status: "info" });
        }

        const doc = createSarthiPdf({
            title: "Bookings Detailed Report",
            periodLabel,
            landscape: true,
        });

        autoTable(doc, {
            startY: 36,
            head: [
                [
                    "Client",
                    "Mobile",
                    "Issue Type",
                    "Mode",
                    "Status",
                    "Fee",
                    "Transaction ID",
                    "Booked Date",
                    "Scheduled Slot",
                ],
            ],
            body: filteredBookings.map((b) => [
                b.user?.name || "-",
                b.user?.mobileNumber || "-",
                b.issueType || "-",
                b.counsellingMode || "-",
                b.status || "-",
                b.isFree ? "Free" : formatAmountPDF(b.payment?.amount || 0),
                b.payment?.transactionId || "-",
                new Date(b.createdAt).toLocaleDateString("en-IN"),
                b.scheduledDateTime
                    ? new Date(b.scheduledDateTime).toLocaleString("en-IN", {
                          dateStyle: "short",
                          timeStyle: "short",
                      })
                    : "-",
            ]),
            theme: "striped",
            headStyles: { fillColor: [13, 148, 136], fontSize: 8.5 },
            styles: { fontSize: 8, cellPadding: 2.5 },
        });

        addPdfFooters(doc);
        doc.save(`sarthi-bookings-report-${fromDate || "all"}-to-${toDate || "now"}.pdf`);
        toast({ title: "Bookings PDF downloaded", status: "success" });
    };

    const downloadUsersPdf = () => {
        if (filteredUsers.length === 0) {
            return toast({ title: "No users registered in selected date range", status: "info" });
        }

        const doc = createSarthiPdf({
            title: "Clients Directory Report",
            periodLabel,
            landscape: true,
        });

        autoTable(doc, {
            startY: 36,
            head: [
                [
                    "Client Name",
                    "Email",
                    "Mobile",
                    "City / State",
                    "Sessions",
                    "Completed",
                    "Total Spent",
                    "Status",
                    "Joined On",
                ],
            ],
            body: filteredUsers.map((u) => [
                u.name || "-",
                u.email || "-",
                u.mobileNumber || "-",
                `${u.city || "-"}, ${u.state || "-"}`,
                u.bookingsCount ?? 0,
                u.completedCount ?? 0,
                formatAmountPDF(u.totalSpent || 0),
                u.isActive !== false ? "Active" : "Inactive",
                new Date(u.createdAt).toLocaleDateString("en-IN"),
            ]),
            theme: "striped",
            headStyles: { fillColor: [15, 118, 110], fontSize: 8.5 },
            styles: { fontSize: 8, cellPadding: 2.5 },
        });

        addPdfFooters(doc);
        doc.save(`sarthi-clients-report-${fromDate || "all"}-to-${toDate || "now"}.pdf`);
        toast({ title: "Clients PDF downloaded", status: "success" });
    };

    return (
        <VStack spacing={6} align="stretch">
            <Flex
                justify="space-between"
                align={{ base: "start", md: "center" }}
                direction={{ base: "column", md: "row" }}
                gap={3}
            >
                <Box>
                    <Heading size="md">{t("pdfReports")}</Heading>
                    <Text fontSize="xs" color="gray.500">
                        Select a date range and download clean, formatted PDF reports with one click.
                    </Text>
                </Box>
                <HStack wrap="wrap" gap={2}>
                    <Button
                        size="sm"
                        variant="primary"
                        rounded="full"
                        leftIcon={<Icon as={FaFilePdf} />}
                        onClick={downloadExecutivePdf}
                    >
                        Executive Summary PDF
                    </Button>
                    <Button
                        size="sm"
                        colorScheme="purple"
                        rounded="full"
                        leftIcon={<Icon as={FaFilePdf} />}
                        onClick={downloadBookingsPdf}
                    >
                        Bookings PDF
                    </Button>
                    <Button
                        size="sm"
                        variant="outline"
                        colorScheme="teal"
                        bg="white"
                        rounded="full"
                        leftIcon={<Icon as={FaFilePdf} />}
                        onClick={downloadUsersPdf}
                    >
                        Clients PDF
                    </Button>
                </HStack>
            </Flex>

            {/* DATE RANGE FILTERS */}
            <Box bg="white" p={5} rounded="2xl" shadow="sm" border="1px solid" borderColor="gray.100">
                <VStack align="stretch" spacing={4}>
                    <HStack wrap="wrap" gap={2}>
                        <Button size="xs" rounded="full" variant={!fromDate && !toDate ? "primary" : "outline"} onClick={() => applyPreset(null)}>
                            All Time
                        </Button>
                        <Button size="xs" rounded="full" variant="outline" onClick={() => applyPreset("month")}>
                            This Month
                        </Button>
                        <Button size="xs" rounded="full" variant="outline" onClick={() => applyPreset(30)}>
                            Last 30 Days
                        </Button>
                        <Button size="xs" rounded="full" variant="outline" onClick={() => applyPreset(90)}>
                            Last 90 Days
                        </Button>
                    </HStack>

                    <Stack direction={{ base: "column", sm: "row" }} spacing={4}>
                        <FormControl maxW={{ sm: "240px" }}>
                            <FormLabel fontSize="xs" fontWeight="700" color="gray.500">FROM DATE</FormLabel>
                            <Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
                        </FormControl>
                        <FormControl maxW={{ sm: "240px" }}>
                            <FormLabel fontSize="xs" fontWeight="700" color="gray.500">TO DATE</FormLabel>
                            <Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
                        </FormControl>
                    </Stack>
                </VStack>
            </Box>

            {/* SUMMARY NUMBERS */}
            <SimpleGrid columns={{ base: 2, md: 4 }} spacing={4}>
                <Box bg="white" p={4} rounded="2xl" shadow="sm" border="1px solid" borderColor="gray.100">
                    <Text fontSize="xs" color="gray.500" fontWeight="600">PERIOD REVENUE</Text>
                    <Text fontSize="2xl" fontWeight="800" color="green.600">
                        ₹{reportMetrics.revenue.toLocaleString("en-IN")}
                    </Text>
                    <Text fontSize="xs" color="gray.400">
                        {reportMetrics.paidCount} paid • {reportMetrics.freeCount} free
                    </Text>
                </Box>

                <Box bg="white" p={4} rounded="2xl" shadow="sm" border="1px solid" borderColor="gray.100">
                    <Text fontSize="xs" color="gray.500" fontWeight="600">BOOKINGS IN PERIOD</Text>
                    <Text fontSize="2xl" fontWeight="800" color="brand.600">{reportMetrics.totalBookings}</Text>
                    <Text fontSize="xs" color="gray.400">
                        {reportMetrics.pending} pending • {reportMetrics.approved} approved
                    </Text>
                </Box>

                <Box bg="white" p={4} rounded="2xl" shadow="sm" border="1px solid" borderColor="gray.100">
                    <Text fontSize="xs" color="gray.500" fontWeight="600">COMPLETED SESSIONS</Text>
                    <Text fontSize="2xl" fontWeight="800" color="purple.600">{reportMetrics.completed}</Text>
                    <Text fontSize="xs" color="gray.400">{reportMetrics.rejected} rejected</Text>
                </Box>

                <Box bg="white" p={4} rounded="2xl" shadow="sm" border="1px solid" borderColor="gray.100">
                    <Text fontSize="xs" color="gray.500" fontWeight="600">NEW CLIENT SIGNUPS</Text>
                    <Text fontSize="2xl" fontWeight="800" color="blue.600">{reportMetrics.newUsers}</Text>
                    <Text fontSize="xs" color="gray.400">Registered in period</Text>
                </Box>
            </SimpleGrid>

            {/* BREAKDOWN TABLE */}
            <Box bg="white" rounded="2xl" shadow="sm" border="1px solid" borderColor="gray.100" overflowX="auto">
                <Box p={5} borderBottom="1px solid" borderColor="gray.100">
                    <Heading size="sm">Category-Wise Performance Summary</Heading>
                </Box>
                <Table variant="simple">
                    <Thead bg="gray.50">
                        <Tr>
                            <Th>Issue Category</Th>
                            <Th isNumeric>Total Bookings</Th>
                            <Th isNumeric>Online</Th>
                            <Th isNumeric>Offline</Th>
                            <Th isNumeric>Revenue (₹)</Th>
                        </Tr>
                    </Thead>
                    <Tbody>
                        {reportMetrics.issueRows.length === 0 ? (
                            <Tr>
                                <Td colSpan={5} textAlign="center" color="gray.400" py={6}>
                                    No booking records for this date range.
                                </Td>
                            </Tr>
                        ) : (
                            reportMetrics.issueRows.map((row) => (
                                <Tr key={row.issue}>
                                    <Td fontWeight="600">{row.issue}</Td>
                                    <Td isNumeric>
                                        <Badge colorScheme="teal" rounded="full">{row.count}</Badge>
                                    </Td>
                                    <Td isNumeric>{row.online}</Td>
                                    <Td isNumeric>{row.offline}</Td>
                                    <Td isNumeric fontWeight="700" color="green.600">
                                        ₹{row.revenue.toLocaleString("en-IN")}
                                    </Td>
                                </Tr>
                            ))
                        )}
                    </Tbody>
                </Table>
            </Box>
        </VStack>
    );
};

export default ReportsTab;
