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
    VStack,
    Divider,
    Grid,
    GridItem,
    Textarea,
    SimpleGrid,
} from "@chakra-ui/react";
import { useMemo, useState, useEffect } from "react";
import AdminHeader from "../components/AdminHeader";
import api from "../../services/api";

const PAGE_SIZE = 5;
const BASE_URL = import.meta.env.VITE_BASE_URL || "http://localhost:5000";

/* ================= STAT CARD ================= */
const StatCard = ({ title, value, color = "teal.400" }) => (
    <Box bg="white" p={4} rounded="xl" shadow="sm" border="1px solid" borderColor="gray.100">
        <Text fontSize="sm" color="gray.500">{title}</Text>
        <Text fontSize="2xl" fontWeight="bold" color={color}>
            {value}
        </Text>
    </Box>
);

const AdminDashboard = () => {
    const toast = useToast();

    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);

    const [isRejectOpen, setIsRejectOpen] = useState(false);
    const [rejectBookingId, setRejectBookingId] = useState(null);
    const [rejectReason, setRejectReason] = useState("");

    const [statusFilter, setStatusFilter] = useState("All");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    const [selectedSession, setSelectedSession] = useState(null);

    const [isScheduleOpen, setIsScheduleOpen] = useState(false);
    const [selectedBookingId, setSelectedBookingId] = useState(null);
    const [scheduleData, setScheduleData] = useState({
        date: "",
        time: "",
        type: "Online",
        comment: "",
    });

    /* ================= FETCH ================= */
    useEffect(() => {
        const fetchSessions = async () => {
            try {
                setLoading(true);
                const token = localStorage.getItem("token");

                const res = await api.get("/bookings", {
                    headers: { Authorization: `Bearer ${token}` },
                });

                setSessions(res.data.bookings || []);
            } catch {
                toast({ title: "Failed to load sessions", status: "error" });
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

            const matchSearch = s.user?.name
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

    /* ================= ACTIONS ================= */
    const rejectBooking = async (id, reason) => {
        try {
            setUpdatingId(id);
            const token = localStorage.getItem("token");

            await api.put(
                `/bookings/${id}/status`,
                { status: "Rejected", adminComment: reason },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            setSessions((prev) =>
                prev.map((s) =>
                    s._id === id
                        ? { ...s, status: "Rejected", adminComment: reason }
                        : s
                )
            );

            toast({ title: "Session Rejected", status: "success" });
        } catch {
            toast({ title: "Failed to reject", status: "error" });
        } finally {
            setUpdatingId(null);
        }
    };

    const handleScheduleConfirm = async () => {
        try {
            setUpdatingId(selectedBookingId);
            const token = localStorage.getItem("token");

            const scheduledDateTime = new Date(
                `${scheduleData.date}T${scheduleData.time}:00`
            ).toISOString();

            await api.put(
                `/bookings/${selectedBookingId}/status`,
                {
                    status: "Approved",
                    scheduledDateTime,
                    adminComment: scheduleData.comment,
                    counsellingMode: scheduleData.type,
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            setSessions((prev) =>
                prev.map((s) =>
                    s._id === selectedBookingId
                        ? { ...s, status: "Approved", scheduledDateTime }
                        : s
                )
            );

            toast({ title: "Session Approved", status: "success" });
            setIsScheduleOpen(false);
        } catch {
            toast({ title: "Failed to approve", status: "error" });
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
        <Flex minH="100vh" bg="gray.50" direction="column">
            <AdminHeader />

            <Box flex="1" p={6}>
                <Heading mb={6}>Session Requests</Heading>

                {/* ================= STATS ================= */}
                <SimpleGrid columns={{ base: 2, md: 4 }} spacing={4} mb={6}>
                    <StatCard title="Total" value={sessions.length} />
                    <StatCard
                        title="Pending"
                        value={sessions.filter(s => s.status === "Pending").length}
                        color="yellow.400"
                    />
                    <StatCard
                        title="Approved"
                        value={sessions.filter(s => s.status === "Approved").length}
                        color="green.400"
                    />
                    <StatCard
                        title="Rejected"
                        value={sessions.filter(s => s.status === "Rejected").length}
                        color="red.400"
                    />
                </SimpleGrid>

                {/* ================= FILTER ================= */}
                <Flex gap={3} mb={6} bg="white" p={4} rounded="xl" shadow="sm">
                    <Select
                        maxW="200px"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="All">All</option>
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                    </Select>

                    <Input
                        placeholder="Search..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </Flex>

                {/* ================= TABLE ================= */}
                {loading ? (
                    <Flex justify="center" minH="200px">
                        <Spinner size="xl" />
                    </Flex>
                ) : (
                    <Box bg="white" rounded="2xl" shadow="md" py={4}>
                        <Table>
                            <Thead bg="gray.100">
                                <Tr>
                                    <Th>Client</Th>
                                    <Th>Date</Th>
                                    <Th>Mode</Th>
                                    <Th>Status</Th>
                                    <Th>Actions</Th>
                                </Tr>
                            </Thead>
                            <Tbody>
                                {paginatedData.map((r) => (
                                    <Tr key={r._id} _hover={{ bg: "gray.50" }}>
                                        <Td>{r.user?.name}</Td>
                                        <Td>{new Date(r.createdAt).toLocaleString()}</Td>
                                        <Td>{r.counsellingMode}</Td>
                                        <Td>
                                            <Badge px={3} py={1} rounded="full" colorScheme={statusColor(r.status)}>
                                                {r.status}
                                            </Badge>
                                        </Td>
                                        <Td>
                                            <HStack>
                                                <Button size="xs" onClick={() => setSelectedSession(r)}>
                                                    View
                                                </Button>

                                                {r.status === "Pending" && (
                                                    <>
                                                        <Button size="xs" colorScheme="green"
                                                            onClick={() => {
                                                                setSelectedBookingId(r._id);
                                                                setIsScheduleOpen(true);
                                                            }}>
                                                            Approve
                                                        </Button>

                                                        <Button size="xs" colorScheme="red" variant="outline"
                                                            onClick={() => {
                                                                setRejectBookingId(r._id);
                                                                setIsRejectOpen(true);
                                                            }}>
                                                            Reject
                                                        </Button>
                                                    </>
                                                )}
                                            </HStack>
                                        </Td>
                                    </Tr>
                                ))}
                            </Tbody>
                        </Table>

                        <Flex mt={4} justify="space-between" align="center">
                            <Button
                                size="sm"
                                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                                isDisabled={page === 1}
                            >
                                Previous
                            </Button>

                            <HStack>
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                                    <Button
                                        key={p}
                                        size="sm"
                                        colorScheme={page === p ? "teal" : "gray"}
                                        onClick={() => setPage(p)}
                                    >
                                        {p}
                                    </Button>
                                ))}
                            </HStack>

                            <Button
                                size="sm"
                                onClick={() =>
                                    setPage((prev) => Math.min(prev + 1, totalPages))
                                }
                                isDisabled={page === totalPages}
                            >
                                Next
                            </Button>
                        </Flex>
                    </Box>
                )}
            </Box>

            {/* ================= FULL DETAILS MODAL (MOBILE RESPONSIVE) ================= */}
            <Modal
                isOpen={Boolean(selectedSession)}
                onClose={() => setSelectedSession(null)}
                size={{ base: "full", md: "xl", lg: "full" }}
                scrollBehavior="inside"
            >
                <ModalOverlay />
                <ModalContent
                    m={{ base: 0, md: 0 }}
                    maxH={{ base: "100vh", md: "90vh" }}
                >
                    <Flex
                        px={{ base: 4, md: 6 }}
                        py={{ base: 3, md: 4 }}
                        justify="space-between"
                        align="center"
                        borderBottom="1px solid #eee"
                        position="sticky"
                        top={0}
                        bg="white"
                        zIndex={1}
                    >
                        <Heading size={{ base: "sm", md: "md" }}>
                            Session Details
                        </Heading>
                        <CloseButton
                            size={{ base: "md", md: "lg" }}
                            onClick={() => setSelectedSession(null)}
                        />
                    </Flex>

                    <ModalBody
                        bg="gray.50"
                        py={{ base: 4, md: 6, lg: 8 }}
                        px={{ base: 3, md: 6, lg: 8 }}
                    >
                        {selectedSession && (
                            <Box maxW="1100px" mx="auto">
                                <VStack spacing={{ base: 4, md: 6 }} align="stretch">
                                    {/* CLIENT INFO */}
                                    <Box
                                        bg="white"
                                        p={{ base: 4, md: 6 }}
                                        rounded="xl"
                                        shadow="sm"
                                    >
                                        <Heading
                                            size={{ base: "xs", md: "sm" }}
                                            mb={{ base: 3, md: 4 }}
                                            color="teal.600"
                                        >
                                            Client Information
                                        </Heading>
                                        <VStack align="stretch" spacing={2}>
                                            <Grid
                                                templateColumns={{
                                                    base: "1fr",
                                                    sm: "120px 1fr",
                                                }}
                                                gap={2}
                                                fontSize={{ base: "sm", md: "md" }}
                                            >
                                                <Text fontWeight="semibold" color="gray.600">
                                                    Name:
                                                </Text>
                                                <Text>{selectedSession.user?.name}</Text>

                                                <Text fontWeight="semibold" color="gray.600">
                                                    Religion:
                                                </Text>
                                                <Text>{selectedSession.religion || "-"}</Text>

                                                <Text fontWeight="semibold" color="gray.600">
                                                    Caste:
                                                </Text>
                                                <Text>{selectedSession.caste || "-"}</Text>

                                                <Text fontWeight="semibold" color="gray.600">
                                                    Email:
                                                </Text>
                                                <Text
                                                    wordBreak="break-word"
                                                    fontSize={{ base: "xs", sm: "sm", md: "md" }}
                                                >
                                                    {selectedSession.user?.email}
                                                </Text>

                                                <Text fontWeight="semibold" color="gray.600">
                                                    Mobile:
                                                </Text>
                                                <Text>
                                                    {selectedSession.user?.mobileNumber}
                                                </Text>

                                                <Text fontWeight="semibold" color="gray.600">
                                                    Address:
                                                </Text>
                                                <Text>{selectedSession.user?.address}</Text>

                                                <Text fontWeight="semibold" color="gray.600">
                                                    City:
                                                </Text>
                                                <Text>{selectedSession.user?.city}</Text>

                                                <Text fontWeight="semibold" color="gray.600">
                                                    Pincode:
                                                </Text>
                                                <Text>{selectedSession.user?.pincode}</Text>
                                            </Grid>
                                        </VStack>
                                    </Box>

                                    {/* IDENTITY */}
                                    <Box
                                        bg="white"
                                        p={{ base: 4, md: 6 }}
                                        rounded="xl"
                                        shadow="sm"
                                    >
                                        <Heading
                                            size={{ base: "xs", md: "sm" }}
                                            mb={{ base: 3, md: 4 }}
                                            color="teal.600"
                                        >
                                            Identity Proof
                                        </Heading>
                                        <VStack align="stretch" spacing={2}>
                                            <Grid
                                                templateColumns={{
                                                    base: "1fr",
                                                    sm: "140px 1fr",
                                                }}
                                                gap={2}
                                                fontSize={{ base: "sm", md: "md" }}
                                            >
                                                <Text fontWeight="semibold" color="gray.600">
                                                    Type:
                                                </Text>
                                                <Text>
                                                    {selectedSession.identityProofType}
                                                </Text>

                                                <Text fontWeight="semibold" color="gray.600">
                                                    Number:
                                                </Text>
                                                <Text>
                                                    {selectedSession.identityProofNumber}
                                                </Text>
                                            </Grid>

                                            {selectedSession.identityProofImage && (
                                                <Box mt={3}>
                                                    <Text
                                                        fontWeight="semibold"
                                                        color="gray.600"
                                                        mb={2}
                                                        fontSize={{ base: "sm", md: "md" }}
                                                    >
                                                        Document Image:
                                                    </Text>
                                                    <Image
                                                        src={`${BASE_URL}${selectedSession.identityProofImage}`}
                                                        maxH={{ base: "200px", md: "300px" }}
                                                        w="100%"
                                                        objectFit="contain"
                                                        rounded="md"
                                                        border="1px solid"
                                                        borderColor="gray.200"
                                                    />
                                                </Box>
                                            )}
                                        </VStack>
                                    </Box>

                                    {/* SESSION INFO */}
                                    <Box
                                        bg="white"
                                        p={{ base: 4, md: 6 }}
                                        rounded="xl"
                                        shadow="sm"
                                    >
                                        <Heading
                                            size={{ base: "xs", md: "sm" }}
                                            mb={{ base: 3, md: 4 }}
                                            color="teal.600"
                                        >
                                            Session Information
                                        </Heading>
                                        <VStack align="stretch" spacing={2}>
                                            <Grid
                                                templateColumns={{
                                                    base: "1fr",
                                                    sm: "140px 1fr",
                                                }}
                                                gap={2}
                                                fontSize={{ base: "sm", md: "md" }}
                                            >
                                                <Text fontWeight="semibold" color="gray.600">
                                                    Issue:
                                                </Text>
                                                <Text>{selectedSession.issueType}</Text>

                                                {selectedSession.partnerDetails && (
                                                    <>
                                                        <Text fontWeight="semibold" color="gray.600">
                                                            Partner Name:
                                                        </Text>
                                                        <Text>{selectedSession.partnerDetails.name}</Text>

                                                        <Text fontWeight="semibold" color="gray.600">
                                                            Partner Age:
                                                        </Text>
                                                        <Text>{selectedSession.partnerDetails.age}</Text>
                                                    </>
                                                )}

                                                <Text fontWeight="semibold" color="gray.600">
                                                    Additional Info:
                                                </Text>
                                                <Text whiteSpace="pre-wrap">
                                                    {selectedSession.additionalNote || "No additional info provided"}
                                                </Text>

                                                <Text fontWeight="semibold" color="gray.600">
                                                    Since:
                                                </Text>
                                                <Text>{selectedSession.issueSince}</Text>

                                                <Text fontWeight="semibold" color="gray.600">
                                                    Mode:
                                                </Text>
                                                <Text>{selectedSession.counsellingMode}</Text>

                                                <Text fontWeight="semibold" color="gray.600">
                                                    Status:
                                                </Text>
                                                <Box>
                                                    <Badge
                                                        colorScheme={statusColor(
                                                            selectedSession.status
                                                        )}
                                                    >
                                                        {selectedSession.status}
                                                    </Badge>
                                                </Box>

                                                <Text fontWeight="semibold" color="gray.600">
                                                    Booked On:
                                                </Text>
                                                <Text fontSize={{ base: "xs", sm: "sm", md: "md" }}>
                                                    {new Date(
                                                        selectedSession.createdAt
                                                    ).toLocaleString()}
                                                </Text>

                                                {selectedSession.scheduledDateTime && (
                                                    <>
                                                        <Text
                                                            fontWeight="semibold"
                                                            color="gray.600"
                                                        >
                                                            Scheduled:
                                                        </Text>
                                                        <Text
                                                            fontSize={{
                                                                base: "xs",
                                                                sm: "sm",
                                                                md: "md",
                                                            }}
                                                        >
                                                            {new Date(
                                                                selectedSession.scheduledDateTime
                                                            ).toLocaleString()}
                                                        </Text>
                                                    </>
                                                )}

                                                {selectedSession.adminComment && (
                                                    <>
                                                        <Text
                                                            fontWeight="semibold"
                                                            color="gray.600"
                                                        >
                                                            Admin Note:
                                                        </Text>
                                                        <Text>
                                                            {selectedSession.adminComment}
                                                        </Text>
                                                    </>
                                                )}

                                                {selectedSession.payment?.amount === 0 && (
                                                    <>
                                                        <Text fontWeight="semibold" color="gray.600">
                                                            Offer:
                                                        </Text>
                                                        <Badge colorScheme="purple">Free Session 🎁</Badge>
                                                    </>
                                                )}
                                            </Grid>
                                        </VStack>
                                    </Box>



                                    {/* PAYMENT */}
                                    <Box
                                        bg="white"
                                        p={{ base: 4, md: 6 }}
                                        rounded="xl"
                                        shadow="sm"
                                    >
                                        <Heading
                                            size={{ base: "xs", md: "sm" }}
                                            mb={{ base: 3, md: 4 }}
                                            color="teal.600"
                                        >
                                            Payment Details
                                        </Heading>
                                        <VStack align="stretch" spacing={2}>
                                            <Grid
                                                templateColumns={{
                                                    base: "1fr",
                                                    sm: "140px 1fr",
                                                }}
                                                gap={2}
                                                fontSize={{ base: "sm", md: "md" }}
                                            >
                                                <Text fontWeight="semibold" color="gray.600">
                                                    Amount:
                                                </Text>
                                                <Text fontWeight="bold" color="green.600">
                                                    ₹{selectedSession.payment?.amount || "0"}
                                                </Text>

                                                <Text fontWeight="semibold" color="gray.600">
                                                    Transaction ID:
                                                </Text>
                                                <Text>
                                                    {selectedSession.payment?.transactionId || "-"}
                                                </Text>

                                                <Text fontWeight="semibold" color="gray.600">
                                                    Payment Time:
                                                </Text>
                                                <Text>
                                                    {selectedSession.payment?.paymentDateTime
                                                        ? new Date(selectedSession.payment.paymentDateTime).toLocaleString()
                                                        : "-"}
                                                </Text>

                                                <Text fontWeight="semibold" color="gray.600">
                                                    Payment Status:
                                                </Text>
                                                <Text color={selectedSession.payment?.amount ? "green.500" : "gray.500"}>
                                                    {selectedSession.payment?.amount ? "Paid" : "Free Session"}
                                                </Text>
                                            </Grid>

                                            {selectedSession.payment?.paymentScreenshot && (
                                                <Box mt={3}>
                                                    <Text
                                                        fontWeight="semibold"
                                                        color="gray.600"
                                                        mb={2}
                                                        fontSize={{ base: "sm", md: "md" }}
                                                    >
                                                        Payment Screenshot:
                                                    </Text>
                                                    <Image
                                                        src={`${BASE_URL}${selectedSession.payment.paymentScreenshot}`}
                                                        maxH={{ base: "200px", md: "300px" }}
                                                        w="100%"
                                                        objectFit="contain"
                                                        rounded="md"
                                                        border="1px solid"
                                                        borderColor="gray.200"
                                                    />
                                                </Box>
                                            )}
                                        </VStack>
                                    </Box>
                                </VStack>
                            </Box>
                        )}
                    </ModalBody>
                </ModalContent>
            </Modal>

            {/* ================= SCHEDULE MODAL (MOBILE RESPONSIVE) ================= */}
            <Modal
                isOpen={isScheduleOpen}
                onClose={() => setIsScheduleOpen(false)}
                isCentered
                size={{ base: "full", sm: "md", md: "lg" }}
            >
                <ModalOverlay />
                <ModalContent m={{ base: 0, sm: 4 }}>
                    <ModalHeader fontSize={{ base: "lg", md: "xl" }}>
                        Schedule Session
                    </ModalHeader>
                    <CloseButton
                        position="absolute"
                        right={{ base: 2, md: 4 }}
                        top={{ base: 2, md: 4 }}
                        onClick={() => setIsScheduleOpen(false)}
                    />

                    <ModalBody pb={6}>
                        <VStack spacing={4} align="stretch">
                            <Box>
                                <Text
                                    mb={2}
                                    fontWeight="semibold"
                                    fontSize={{ base: "sm", md: "md" }}
                                >
                                    Select Date
                                </Text>
                                <Input
                                    type="date"
                                    size={{ base: "md", md: "lg" }}
                                    onChange={(e) =>
                                        setScheduleData({
                                            ...scheduleData,
                                            date: e.target.value,
                                        })
                                    }
                                />
                            </Box>

                            <Box>
                                <Text
                                    mb={2}
                                    fontWeight="semibold"
                                    fontSize={{ base: "sm", md: "md" }}
                                >
                                    Select Time
                                </Text>
                                <Input
                                    type="time"
                                    size={{ base: "md", md: "lg" }}
                                    onChange={(e) =>
                                        setScheduleData({
                                            ...scheduleData,
                                            time: e.target.value,
                                        })
                                    }
                                />
                            </Box>

                            <Box>
                                <Text
                                    mb={2}
                                    fontWeight="semibold"
                                    fontSize={{ base: "sm", md: "md" }}
                                >
                                    Session Mode
                                </Text>
                                <Select
                                    value={scheduleData.type}
                                    size={{ base: "md", md: "lg" }}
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
                            </Box>

                            <Box>
                                <Text
                                    mb={2}
                                    fontWeight="semibold"
                                    fontSize={{ base: "sm", md: "md" }}
                                >
                                    Admin Comment (Optional)
                                </Text>
                                <Input
                                    placeholder="Add any notes or instructions..."
                                    value={scheduleData.comment}
                                    size={{ base: "md", md: "lg" }}
                                    onChange={(e) =>
                                        setScheduleData({
                                            ...scheduleData,
                                            comment: e.target.value,
                                        })
                                    }
                                />
                            </Box>
                        </VStack>
                    </ModalBody>

                    <ModalFooter
                        flexDirection={{ base: "column", sm: "row" }}
                        gap={{ base: 2, sm: 0 }}
                    >
                        <Button
                            mr={{ base: 0, sm: 3 }}
                            onClick={() => setIsScheduleOpen(false)}
                            w={{ base: "full", sm: "auto" }}
                            size={{ base: "md", md: "md" }}
                        >
                            Cancel
                        </Button>
                        <Button
                            colorScheme="green"
                            isLoading={updatingId === selectedBookingId}
                            onClick={handleScheduleConfirm}
                            w={{ base: "full", sm: "auto" }}
                            size={{ base: "md", md: "md" }}
                        >
                            Confirm & Approve
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>

            {/* ================= REJECT MODAL ================= */}
            <Modal
                isOpen={isRejectOpen}
                onClose={() => setIsRejectOpen(false)}
                isCentered
            >
                <ModalOverlay />
                <ModalContent>
                    <ModalHeader>Reject Session</ModalHeader>

                    <CloseButton
                        position="absolute"
                        right="12px"
                        top="12px"
                        onClick={() => setIsRejectOpen(false)}
                    />

                    <ModalBody>
                        <VStack align="stretch" spacing={3}>
                            <Text fontWeight="semibold">
                                Enter reason for rejection *
                            </Text>

                            <Textarea
                                placeholder="Enter rejection reason..."
                                value={rejectReason}
                                onChange={(e) => setRejectReason(e.target.value)}
                            />
                        </VStack>
                    </ModalBody>

                    <ModalFooter>
                        <Button mr={3} onClick={() => setIsRejectOpen(false)}>
                            Cancel
                        </Button>

                        <Button
                            colorScheme="red"
                            isLoading={updatingId === rejectBookingId}
                            onClick={async () => {
                                if (!rejectReason.trim()) {
                                    toast({
                                        title: "Reason is required",
                                        status: "error",
                                    });
                                    return;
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
        </Flex>
    );
};

export default AdminDashboard;