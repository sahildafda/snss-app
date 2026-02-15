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
    VStack,
    Stack,
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Spinner,
    useToast,
    Image,
    CloseButton,
    Divider,
} from "@chakra-ui/react";
import { useMemo, useState, useEffect } from "react";
import AdminHeader from "../components/AdminHeader";
import api from "../../services/api";

const PAGE_SIZE = 5;
const BASE_URL = "http://localhost:5000";

const AdminDashboard = () => {
    const toast = useToast();

    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);

    const [statusFilter, setStatusFilter] = useState("All");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    const [selectedSession, setSelectedSession] = useState(null);

    // Schedule Modal
    const [isScheduleOpen, setIsScheduleOpen] = useState(false);
    const [selectedBookingId, setSelectedBookingId] = useState(null);
    const [scheduleData, setScheduleData] = useState({
        date: "",
        time: "",
        type: "Online",
        comment: "",
    });

    /* ================= FETCH BOOKINGS ================= */
    useEffect(() => {
        const fetchSessions = async () => {
            try {
                setLoading(true);
                const token = localStorage.getItem("token");

                const res = await api.get("/bookings", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                setSessions(res.data.bookings || []);
            } catch (error) {
                toast({
                    title: "Failed to load sessions",
                    status: "error",
                });
            } finally {
                setLoading(false);
            }
        };

        fetchSessions();
    }, [toast]);

    /* ================= FILTER ================= */
    const filteredData = useMemo(() => {
        return sessions.filter((s) => {
            const matchStatus =
                statusFilter === "All" || s.status === statusFilter;

            const matchSearch =
                s.user?.name
                    ?.toLowerCase()
                    .includes(search.toLowerCase());

            return matchStatus && matchSearch;
        });
    }, [sessions, statusFilter, search]);

    const totalPages = Math.ceil(filteredData.length / PAGE_SIZE);
    const paginatedData = filteredData.slice(
        (page - 1) * PAGE_SIZE,
        page * PAGE_SIZE
    );

    /* ================= REJECT ================= */
    const rejectBooking = async (id) => {
        try {
            setUpdatingId(id);
            const token = localStorage.getItem("token");

            await api.put(
                `/bookings/${id}/status`,
                { status: "Rejected" },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setSessions((prev) =>
                prev.map((s) =>
                    s._id === id ? { ...s, status: "Rejected" } : s
                )
            );

            toast({
                title: "Session Rejected",
                status: "success",
            });
        } catch {
            toast({
                title: "Failed to reject",
                status: "error",
            });
        } finally {
            setUpdatingId(null);
        }
    };

    /* ================= GENERATE MEET LINK ================= */
    const generateMeetLink = () => {
        const randomString = Math.random().toString(36).substring(2, 12);
        return `https://meet.google.com/${randomString}`;
    };

    /* ================= APPROVE WITH SCHEDULING ================= */
    const handleScheduleConfirm = async () => {
        try {
            setUpdatingId(selectedBookingId);

            const token = localStorage.getItem("token");

            const scheduledDateTime = new Date(
                `${scheduleData.date}T${scheduleData.time}`
            ).toISOString();

            await api.put(
                `/bookings/${selectedBookingId}/status`,
                {
                    status: "Approved",
                    scheduledDateTime,
                    adminComment: scheduleData.comment,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setSessions((prev) =>
                prev.map((s) =>
                    s._id === selectedBookingId
                        ? {
                            ...s,
                            status: "Approved",
                            scheduledDateTime,
                            adminComment: scheduleData.comment,
                        }
                        : s
                )
            );

            toast({
                title: "Session Approved",
                status: "success",
            });

            setIsScheduleOpen(false);

        } catch {
            toast({
                title: "Failed to approve",
                status: "error",
            });
        } finally {
            setUpdatingId(null);
        }
    };

    const statusColor = (status) =>
        status === "Approved"
            ? "green"
            : status === "Rejected"
                ? "red"
                : "yellow";

    return (
        <Flex minH="100vh" bg="gray.50">
            <Box flex="1">
                <AdminHeader />

                <Box p={6}>
                    <Heading size="lg" mb={6}>
                        Session Requests
                    </Heading>

                    {/* FILTER */}
                    <HStack mb={6} spacing={4}>
                        <Select
                            maxW="200px"
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                setPage(1);
                            }}
                        >
                            <option value="All">All</option>
                            <option value="Pending">Pending</option>
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                        </Select>

                        <Input
                            placeholder="Search by client name"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                        />
                    </HStack>

                    {loading ? (
                        <Spinner size="lg" />
                    ) : (
                        <>
                            <Box bg="white" rounded="xl" shadow="sm">
                                <Table>
                                    <Thead bg="gray.100">
                                        <Tr>
                                            <Th>Client</Th>
                                            <Th>Booked On</Th>
                                            <Th>Mode</Th>
                                            <Th>Status</Th>
                                            <Th>Actions</Th>
                                        </Tr>
                                    </Thead>
                                    <Tbody>
                                        {paginatedData.map((r) => (
                                            <Tr key={r._id}>
                                                <Td>{r.user?.name}</Td>
                                                <Td>
                                                    {new Date(r.createdAt).toLocaleString()}
                                                </Td>
                                                <Td>{r.counsellingMode}</Td>
                                                <Td>
                                                    <Badge colorScheme={statusColor(r.status)}>
                                                        {r.status}
                                                    </Badge>
                                                </Td>
                                                <Td>
                                                    <Button
                                                        size="sm"
                                                        mr={2}
                                                        onClick={() =>
                                                            setSelectedSession(r)
                                                        }
                                                    >
                                                        View
                                                    </Button>

                                                    {r.status === "Pending" && (
                                                        <>
                                                            <Button
                                                                size="sm"
                                                                colorScheme="green"
                                                                mr={2}
                                                                isLoading={updatingId === r._id}
                                                                onClick={() => {
                                                                    setSelectedBookingId(r._id);
                                                                    setIsScheduleOpen(true);
                                                                }}
                                                            >
                                                                Approve
                                                            </Button>
                                                            <Button
                                                                size="sm"
                                                                colorScheme="red"
                                                                variant="outline"
                                                                isLoading={updatingId === r._id}
                                                                onClick={() =>
                                                                    rejectBooking(r._id)
                                                                }
                                                            >
                                                                Reject
                                                            </Button>
                                                        </>
                                                    )}
                                                </Td>
                                            </Tr>
                                        ))}
                                    </Tbody>
                                </Table>
                            </Box>

                            {/* ================= PAGINATION ================= */}
                            {totalPages > 1 && (
                                <Flex
                                    justify="space-between"
                                    align="center"
                                    mt={4}
                                    p={4}
                                    bg="white"
                                    rounded="xl"
                                    shadow="sm"
                                >
                                    <Button
                                        size="sm"
                                        onClick={() =>
                                            setPage((prev) =>
                                                Math.max(prev - 1, 1)
                                            )
                                        }
                                        isDisabled={page === 1}
                                    >
                                        Previous
                                    </Button>

                                    <HStack spacing={2}>
                                        {Array.from(
                                            { length: totalPages },
                                            (_, i) => i + 1
                                        ).map((p) => (
                                            <Button
                                                key={p}
                                                size="sm"
                                                colorScheme={
                                                    page === p ? "teal" : "gray"
                                                }
                                                variant={
                                                    page === p
                                                        ? "solid"
                                                        : "outline"
                                                }
                                                onClick={() => setPage(p)}
                                            >
                                                {p}
                                            </Button>
                                        ))}
                                    </HStack>

                                    <Button
                                        size="sm"
                                        onClick={() =>
                                            setPage((prev) =>
                                                Math.min(prev + 1, totalPages)
                                            )
                                        }
                                        isDisabled={page === totalPages}
                                    >
                                        Next
                                    </Button>
                                </Flex>
                            )}
                        </>
                    )}
                </Box>
            </Box>

            {/* ================= FULLSCREEN DETAILS MODAL ================= */}
            <Modal
                isOpen={Boolean(selectedSession)}
                onClose={() => setSelectedSession(null)}
                size="full"
            >
                <ModalOverlay />
                <ModalContent>
                    <Flex
                        px={8}
                        py={4}
                        justify="space-between"
                        borderBottom="1px solid #eee"
                    >
                        <Heading size="md">Session Details</Heading>
                        <CloseButton
                            size="lg"
                            onClick={() => setSelectedSession(null)}
                        />
                    </Flex>

                    <ModalBody bg="gray.50" py={8}>
                        {selectedSession && (
                            <Box maxW="1100px" mx="auto">
                                <Stack spacing={6}>

                                    <Box bg="white" p={6} rounded="xl">
                                        <Heading size="sm" mb={4}>
                                            Client Information
                                        </Heading>
                                        <Text>Name: {selectedSession.user?.name}</Text>
                                        <Text>Email: {selectedSession.user?.email}</Text>
                                        <Text>Mobile: {selectedSession.user?.mobileNumber}</Text>
                                        <Text>Address: {selectedSession.user?.address}</Text>
                                        <Text>City: {selectedSession.user?.city}</Text>
                                        <Text>Pincode: {selectedSession.user?.pincode}</Text>
                                    </Box>

                                    <Box bg="white" p={6} rounded="xl">
                                        <Heading size="sm" mb={4}>
                                            Session Info
                                        </Heading>
                                        <Text>Issue: {selectedSession.issueType}</Text>
                                        <Text>Since: {selectedSession.issueSince}</Text>
                                        <Text>
                                            Booked On:{" "}
                                            {new Date(selectedSession.createdAt)
                                                .toLocaleString()}
                                        </Text>
                                    </Box>

                                    <Box bg="white" p={6} rounded="xl">
                                        <Heading size="sm" mb={4}>
                                            Payment
                                        </Heading>
                                        <Text>Amount: ₹{selectedSession.payment?.amount}</Text>
                                        {selectedSession.payment?.paymentScreenshot && (
                                            <Image
                                                mt={3}
                                                src={`${BASE_URL}${selectedSession.payment.paymentScreenshot}`}
                                                maxH="300px"
                                            />
                                        )}
                                    </Box>

                                </Stack>
                            </Box>
                        )}
                    </ModalBody>
                </ModalContent>
            </Modal>

            {/* ================= SCHEDULE MODAL ================= */}
            <Modal
                isOpen={isScheduleOpen}
                onClose={() => setIsScheduleOpen(false)}
                isCentered
            >
                <ModalOverlay />
                <ModalContent>
                    <ModalHeader>Schedule Session</ModalHeader>
                    <ModalBody>
                        <Stack spacing={4}>
                            <Input
                                type="date"
                                onChange={(e) =>
                                    setScheduleData({
                                        ...scheduleData,
                                        date: e.target.value,
                                    })
                                }
                            />
                            <Input
                                type="time"
                                onChange={(e) =>
                                    setScheduleData({
                                        ...scheduleData,
                                        time: e.target.value,
                                    })
                                }
                            />
                            <Select
                                onChange={(e) =>
                                    setScheduleData({
                                        ...scheduleData,
                                        type: e.target.value,
                                    })
                                }
                            >
                                <option value="Online">Online</option>
                                <option value="Offline">Offline</option>
                            </Select>
                        </Stack>
                    </ModalBody>
                    <ModalFooter>
                        <Button mr={3} onClick={() => setIsScheduleOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            colorScheme="green"
                            isLoading={updatingId === selectedBookingId}
                            onClick={handleScheduleConfirm}
                        >
                            Confirm & Approve
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </Flex>
    );
};

export default AdminDashboard;