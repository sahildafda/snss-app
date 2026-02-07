// admin/pages/AdminDashboard.jsx
import {
    Box,
    Flex,
    useDisclosure,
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
    useBreakpointValue
} from "@chakra-ui/react";
import { useMemo, useState } from "react";
import AdminHeader from "../components/AdminHeader";
import {
    AdminSidebarDesktop,
    AdminSidebarMobile
} from "../components/AdminSidebar";

const PAGE_SIZE = 5;

const AdminDashboard = () => {
    const { isOpen, onOpen, onClose } = useDisclosure();
    const isMobile = useBreakpointValue({ base: true, md: false });

    /* ---------------- STATE ---------------- */
    const [statusFilter, setStatusFilter] = useState("All");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [selectedSession, setSelectedSession] = useState(null);

    /* ---------------- SAMPLE DATA ---------------- */
    const sessionRequests = [
        {
            id: "SR001",
            name: "Jane Cooper",
            email: "jane.cooper@example.com",
            date: "Oct 24, 2026",
            time: "14:00 - 15:00",
            status: "Pending",
            reason: "Relationship counseling and communication issues."
        },
        {
            id: "SR002",
            name: "Robert Fox",
            email: "robert.fox@example.com",
            date: "Oct 25, 2026",
            time: "09:30 - 10:30",
            status: "Approved",
            reason: "Work stress and anxiety."
        },
        {
            id: "SR003",
            name: "Esther Howard",
            email: "esther.h@example.com",
            date: "Oct 26, 2026",
            time: "11:00 - 12:00",
            status: "Rejected",
            reason: "Needs rescheduling."
        },
        {
            id: "SR004",
            name: "Cody Fisher",
            email: "cody.f@example.com",
            date: "Oct 27, 2026",
            time: "13:00 - 14:00",
            status: "Pending",
            reason: "Anxiety and self-confidence issues."
        },
        {
            id: "SR005",
            name: "Bessie Cooper",
            email: "bessie.c@example.com",
            date: "Oct 28, 2026",
            time: "15:00 - 16:00",
            status: "Pending",
            reason: "Family conflicts and stress."
        }
    ];

    /* ---------------- HELPERS ---------------- */
    const statusColor = (s) =>
        s === "Approved" ? "green" : s === "Rejected" ? "red" : "yellow";

    /* ---------------- FILTER + PAGINATION ---------------- */
    const filteredData = useMemo(() => {
        return sessionRequests.filter((s) => {
            const matchStatus =
                statusFilter === "All" || s.status === statusFilter;
            const matchSearch = s.name
                .toLowerCase()
                .includes(search.toLowerCase());
            return matchStatus && matchSearch;
        });
    }, [statusFilter, search]);

    const totalPages = Math.ceil(filteredData.length / PAGE_SIZE);

    const paginatedData = filteredData.slice(
        (page - 1) * PAGE_SIZE,
        page * PAGE_SIZE
    );

    /* ---------------- ACTIONS ---------------- */
    const approve = (id) => console.log("Approve", id);
    const reject = (id) => console.log("Reject", id);

    return (
        <Flex minH="100vh" bg="gray.50">
            <AdminSidebarDesktop />
            <AdminSidebarMobile isOpen={isOpen} onClose={onClose} />

            <Box flex="1">
                <AdminHeader onOpen={onOpen} />

                <Box p={{ base: 4, md: 6 }}>
                    <Heading size="lg" mb={4}>
                        Session Requests
                    </Heading>

                    {/* ---------------- FILTERS ---------------- */}
                    <HStack spacing={3} flexWrap="wrap" mb={4}>
                        <Select
                            maxW="180px"
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                setPage(1);
                            }}
                        >
                            <option value="All">All Status</option>
                            <option value="Pending">Pending</option>
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                        </Select>

                        <Input
                            maxW="260px"
                            placeholder="Search by name"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                        />
                    </HStack>

                    {/* ---------------- MOBILE VIEW ---------------- */}
                    {isMobile ? (
                        <VStack spacing={4} align="stretch">
                            {paginatedData.map((r) => (
                                <Box
                                    key={r.id}
                                    bg="white"
                                    p={4}
                                    rounded="md"
                                    border="1px solid"
                                    borderColor="gray.100"
                                >
                                    <Stack spacing={2}>
                                        <Text fontWeight="600">{r.name}</Text>
                                        <Text fontSize="sm" color="gray.500">
                                            {r.date} • {r.time}
                                        </Text>

                                        <Badge colorScheme={statusColor(r.status)}>
                                            {r.status}
                                        </Badge>

                                        <Button
                                            variant={"primary"}
                                            colorScheme="brand"
                                            onClick={() => {
                                                setSelectedSession(r);
                                                onOpen();
                                            }}
                                        >
                                            View Details
                                        </Button>

                                        {r.status === "Pending" && (
                                            <HStack>
                                                <Button
                                                    size="sm"
                                                    variant="primary"
                                                    onClick={() => approve(r.id)}
                                                >
                                                    Approve
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    colorScheme="red"
                                                    onClick={() => reject(r.id)}
                                                >
                                                    Reject
                                                </Button>
                                            </HStack>
                                        )}
                                    </Stack>
                                </Box>
                            ))}
                        </VStack>
                    ) : (
                        /* ---------------- DESKTOP VIEW ---------------- */
                        <Box bg="white" border="1px solid" borderColor="gray.100">
                            <Table>
                                <Thead bg="gray.50">
                                    <Tr>
                                        <Th>Client</Th>
                                        <Th>Date</Th>
                                        <Th>Time</Th>
                                        <Th>Status</Th>
                                        <Th>Actions</Th>
                                    </Tr>
                                </Thead>
                                <Tbody>
                                    {paginatedData.map((r) => (
                                        <Tr key={r.id}>
                                            <Td fontWeight="500">{r.name}</Td>
                                            <Td>{r.date}</Td>
                                            <Td>{r.time}</Td>
                                            <Td>
                                                <Badge colorScheme={statusColor(r.status)}>
                                                    {r.status}
                                                </Badge>
                                            </Td>
                                            <Td>
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    color="brand.600"
                                                    mr={4}
                                                    onClick={() => {
                                                        setSelectedSession(r);
                                                        onOpen();
                                                    }}
                                                >
                                                    View
                                                </Button>
                                                {r.status === "Pending" && (
                                                    <>
                                                        <Button
                                                            size="sm"
                                                            colorScheme="green"
                                                            mr={2}
                                                            onClick={() => approve(r.id)}
                                                        >
                                                            Approve
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            colorScheme="red"
                                                            onClick={() => reject(r.id)}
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
                    )}

                    {/* ---------------- PAGINATION ---------------- */}
                    {totalPages > 1 && (
                        <HStack justify="center" mt={6}>
                            <Button
                                size="sm"
                                isDisabled={page === 1}
                                onClick={() => setPage(page - 1)}
                            >
                                Previous
                            </Button>
                            <Text fontSize="sm">
                                Page {page} of {totalPages}
                            </Text>
                            <Button
                                size="sm"
                                isDisabled={page === totalPages}
                                onClick={() => setPage(page + 1)}
                            >
                                Next
                            </Button>
                        </HStack>
                    )}
                </Box>
            </Box>

            {/* ---------------- VIEW MODAL ---------------- */}
            <Modal isOpen={!!selectedSession} onClose={() => setSelectedSession(null)}>
                <ModalOverlay />
                <ModalContent>
                    <ModalHeader>Session Details</ModalHeader>
                    <ModalBody>
                        {selectedSession && (
                            <Stack spacing={2}>
                                <Text><b>Name:</b> {selectedSession.name}</Text>
                                <Text><b>Email:</b> {selectedSession.email}</Text>
                                <Text><b>Date:</b> {selectedSession.date}</Text>
                                <Text><b>Time:</b> {selectedSession.time}</Text>
                                <Text><b>Reason:</b> {selectedSession.reason}</Text>
                            </Stack>
                        )}
                    </ModalBody>
                    <ModalFooter>
                        <Button onClick={() => setSelectedSession(null)}>Close</Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </Flex>
    );
};

export default AdminDashboard;