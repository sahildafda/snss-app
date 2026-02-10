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
    useBreakpointValue,
    Divider,
} from "@chakra-ui/react";
import { useMemo, useState } from "react";
import AdminHeader from "../components/AdminHeader";

const PAGE_SIZE = 5;

const AdminDashboard = () => {
    const isMobile = useBreakpointValue({ base: true, md: false });

    const [statusFilter, setStatusFilter] = useState("All");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [selectedSession, setSelectedSession] = useState(null);

    const [sessions, setSessions] = useState([
        {
            id: "SR001",
            name: "Jane Cooper",
            email: "jane.cooper@example.com",
            date: "Oct 24, 2026",
            time: "14:00 - 15:00",
            status: "Pending",
            reason: "Relationship counseling and communication issues.",
        },
        {
            id: "SR002",
            name: "Robert Fox",
            email: "robert.fox@example.com",
            date: "Oct 25, 2026",
            time: "09:30 - 10:30",
            status: "Approved",
            reason: "Work stress and anxiety.",
        },
        {
            id: "SR003",
            name: "Esther Howard",
            email: "esther.h@example.com",
            date: "Oct 26, 2026",
            time: "11:00 - 12:00",
            status: "Rejected",
            reason: "Needs rescheduling.",
        },
        {
            id: "SR004",
            name: "Cody Fisher",
            email: "cody.f@example.com",
            date: "Oct 27, 2026",
            time: "13:00 - 14:00",
            status: "Pending",
            reason: "Anxiety and self-confidence issues.",
        },
    ]);

    const statusColor = (s) =>
        s === "Approved" ? "green" : s === "Rejected" ? "red" : "yellow";

    const filteredData = useMemo(() => {
        return sessions.filter((s) => {
            const matchStatus =
                statusFilter === "All" || s.status === statusFilter;
            const matchSearch = s.name
                .toLowerCase()
                .includes(search.toLowerCase());
            return matchStatus && matchSearch;
        });
    }, [sessions, statusFilter, search]);

    const totalPages = Math.ceil(filteredData.length / PAGE_SIZE);
    const paginatedData = filteredData.slice(
        (page - 1) * PAGE_SIZE,
        page * PAGE_SIZE
    );

    const approve = (id) => {
        setSessions((prev) =>
            prev.map((s) =>
                s.id === id ? { ...s, status: "Approved" } : s
            )
        );
    };

    const reject = (id) => {
        setSessions((prev) =>
            prev.map((s) =>
                s.id === id ? { ...s, status: "Rejected" } : s
            )
        );
    };

    return (
        <Flex minH="100vh" bg="gray.50">
            <Box flex="1">
                <AdminHeader />

                <Box p={{ base: 4, md: 6 }}>
                    <Heading size="lg" mb={6}>
                        Session Requests
                    </Heading>

                    {/* FILTER BAR */}
                    <HStack
                        spacing={3}
                        mb={6}
                        bg="white"
                        p={4}
                        rounded="xl"
                        shadow="sm"
                    >
                        <Select
                            maxW="200px"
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
                            placeholder="Search by client name"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                        />
                    </HStack>

                    {/* MOBILE VIEW */}
                    {isMobile ? (
                        <VStack spacing={4} align="stretch">
                            {paginatedData.map((r) => (
                                <Box
                                    key={r.id}
                                    bg="white"
                                    rounded="xl"
                                    shadow="md"
                                    border="1px solid"
                                    borderColor="gray.100"
                                    transition="all 0.2s"
                                    _hover={{ shadow: "lg", transform: "translateY(-2px)" }}
                                    overflow="hidden"
                                >
                                    <Box
                                        h="4px"
                                        bg={
                                            r.status === "Approved"
                                                ? "green.400"
                                                : r.status === "Rejected"
                                                    ? "red.400"
                                                    : "yellow.400"
                                        }
                                    />

                                    <Box p={4}>
                                        <Stack spacing={3}>
                                            <HStack justify="space-between">
                                                <Text fontWeight="600">{r.name}</Text>
                                                <Badge
                                                    px={3}
                                                    py={1}
                                                    rounded="full"
                                                    colorScheme={statusColor(r.status)}
                                                >
                                                    {r.status}
                                                </Badge>
                                            </HStack>

                                            <Text fontSize="sm" color="gray.500">
                                                {r.date} • {r.time}
                                            </Text>

                                            <Divider />

                                            <Button
                                                variant="primary"
                                                onClick={() => setSelectedSession(r)}
                                            >
                                                View Details
                                            </Button>

                                            {r.status === "Pending" && (
                                                <HStack>
                                                    <Button
                                                        w="50%"
                                                        size="sm"
                                                        colorScheme="green"
                                                        onClick={() => approve(r.id)}
                                                    >
                                                        Approve
                                                    </Button>
                                                    <Button
                                                        w="50%"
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
                                </Box>
                            ))}
                        </VStack>
                    ) : (
                        /* DESKTOP VIEW */
                        <Box bg="white" rounded="xl" shadow="sm" overflow="hidden">
                            <Table>
                                <Thead bg="gray.100">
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
                                        <Tr
                                            key={r.id}
                                            _hover={{ bg: "gray.50" }}
                                        >
                                            <Td fontWeight="500">{r.name}</Td>
                                            <Td>{r.date}</Td>
                                            <Td>{r.time}</Td>
                                            <Td>
                                                <Badge
                                                    px={3}
                                                    py={1}
                                                    rounded="full"
                                                    colorScheme={statusColor(r.status)}
                                                >
                                                    {r.status}
                                                </Badge>
                                            </Td>
                                            <Td>
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    mr={3}
                                                    onClick={() => setSelectedSession(r)}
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

                    {/* PAGINATION */}
                    {totalPages > 1 && (
                        <HStack justify="center" mt={8}>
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

            {/* VIEW MODAL */}
            <Modal
                isOpen={Boolean(selectedSession)}
                onClose={() => setSelectedSession(null)}
                isCentered
            >
                <ModalOverlay />
                <ModalContent rounded="xl">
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
                        <Button onClick={() => setSelectedSession(null)}>
                            Close
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </Flex>
    );
};

export default AdminDashboard;