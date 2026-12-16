import {
    Box,
    Flex,
    Heading,
    Text,
    Input,
    Select,
    Button,
    Badge,
    Table,
    Thead,
    Tbody,
    Tr,
    Th,
    Td,
    VStack,
    HStack,
    Stack,
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    CloseButton,
    Grid,
    Icon,
    useBreakpointValue,
    useToast,
} from "@chakra-ui/react";
import { useMemo, useState } from "react";
import { FaWhatsapp, FaDownload, FaEye, FaUserCheck, FaUserSlash } from "react-icons/fa";
import api from "../../services/api";
import { useLanguage } from "../../context/LanguageContext";

const UsersTab = ({ users, onRefreshUsers }) => {
    const toast = useToast();
    const { t } = useLanguage();
    const isMobile = useBreakpointValue({ base: true, lg: false });

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [selectedUser, setSelectedUser] = useState(null);
    const [togglingId, setTogglingId] = useState(null);

    const filteredUsers = useMemo(() => {
        const q = search.trim().toLowerCase();
        return (users || []).filter((u) => {
            const isActive = u.isActive !== false;
            const matchStatus =
                statusFilter === "All" ||
                (statusFilter === "Active" && isActive) ||
                (statusFilter === "Inactive" && !isActive);

            const matchSearch =
                !q ||
                u.name?.toLowerCase().includes(q) ||
                u.email?.toLowerCase().includes(q) ||
                u.mobileNumber?.includes(q) ||
                u.city?.toLowerCase().includes(q);

            return matchStatus && matchSearch;
        });
    }, [users, search, statusFilter]);

    const handleToggleActive = async (user) => {
        try {
            setTogglingId(user._id);
            const token = localStorage.getItem("token");
            const res = await api.patch(
                `/admin/users/${user._id}/toggle-active`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast({ title: res.data.message, status: "success" });
            if (onRefreshUsers) onRefreshUsers();
        } catch {
            toast({ title: "Failed to update user status", status: "error" });
        } finally {
            setTogglingId(null);
        }
    };

    const openWhatsApp = (u) => {
        const raw = (u.mobileNumber || "").replace(/\D/g, "");
        if (!raw) return;
        const phone = raw.length === 10 ? `91${raw}` : raw;
        const msg = `Namaste ${u.name}, this is Team Sarthi checking in with you.`;
        window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
    };

    const exportUsersCSV = () => {
        if (filteredUsers.length === 0) {
            return toast({ title: "No users to export", status: "info" });
        }

        const headers = [
            "Name",
            "Email",
            "Mobile",
            "Gender",
            "City",
            "State",
            "Pincode",
            "Sessions Booked",
            "Completed",
            "Total Spent (INR)",
            "Status",
            "Joined On",
        ];

        const rows = filteredUsers.map((u) => [
            u.name || "",
            u.email || "",
            u.mobileNumber || "",
            u.gender || "",
            u.city || "",
            u.state || "",
            u.pincode || "",
            u.bookingsCount || 0,
            u.completedCount || 0,
            u.totalSpent || 0,
            u.isActive !== false ? "Active" : "Inactive",
            u.createdAt ? new Date(u.createdAt).toLocaleDateString("en-IN") : "",
        ]);

        const csv = [headers, ...rows]
            .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
            .join("\n");

        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `sarthi-users-${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <VStack spacing={5} align="stretch">
            <Flex justify="space-between" align={{ base: "start", sm: "center" }} direction={{ base: "column", sm: "row" }} gap={3}>
                <Box>
                    <Heading size="md">{t("registeredClients")} ({filteredUsers.length})</Heading>
                    <Text fontSize="xs" color="gray.500">
                        View client profiles, booking history, total spend, and account status.
                    </Text>
                </Box>
                <Button
                    size="sm"
                    variant="primary"
                    rounded="full"
                    leftIcon={<Icon as={FaDownload} />}
                    onClick={exportUsersCSV}
                >
                    Export Users CSV
                </Button>
            </Flex>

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
                <Select maxW={{ base: "full", sm: "180px" }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="All">All Users</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                </Select>
                <Input
                    placeholder="Search by name, email, phone, or city..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </Stack>

            {filteredUsers.length === 0 ? (
                <Box bg="white" p={10} rounded="2xl" textAlign="center" shadow="sm">
                    <Text color="gray.500">No users found.</Text>
                </Box>
            ) : isMobile ? (
                <VStack spacing={4} align="stretch">
                    {filteredUsers.map((u) => {
                        const isActive = u.isActive !== false;
                        return (
                            <Box key={u._id} bg="white" p={4} rounded="2xl" shadow="sm" border="1px solid" borderColor="gray.100">
                                <Flex justify="space-between" align="start" mb={2}>
                                    <Box>
                                        <Text fontWeight="700">{u.name}</Text>
                                        <Text fontSize="xs" color="gray.500">{u.email}</Text>
                                        <Text fontSize="xs" color="gray.500">{u.mobileNumber} • {u.city}</Text>
                                    </Box>
                                    <Badge colorScheme={isActive ? "green" : "red"} rounded="full">
                                        {isActive ? "Active" : "Inactive"}
                                    </Badge>
                                </Flex>
                                <HStack fontSize="xs" color="gray.600" mb={3} spacing={4}>
                                    <Text>Sessions: <strong>{u.bookingsCount}</strong></Text>
                                    <Text>Spent: <strong>₹{u.totalSpent?.toLocaleString("en-IN")}</strong></Text>
                                </HStack>
                                <Flex wrap="wrap" gap={2}>
                                    <Button size="xs" variant="outline" rounded="full" leftIcon={<Icon as={FaEye} />} onClick={() => setSelectedUser(u)}>
                                        Profile
                                    </Button>
                                    <Button size="xs" colorScheme="whatsapp" rounded="full" leftIcon={<Icon as={FaWhatsapp} />} onClick={() => openWhatsApp(u)}>
                                        WhatsApp
                                    </Button>
                                    <Button
                                        size="xs"
                                        colorScheme={isActive ? "red" : "green"}
                                        variant="outline"
                                        rounded="full"
                                        isLoading={togglingId === u._id}
                                        onClick={() => handleToggleActive(u)}
                                    >
                                        {isActive ? "Deactivate" : "Activate"}
                                    </Button>
                                </Flex>
                            </Box>
                        );
                    })}
                </VStack>
            ) : (
                <Box bg="white" rounded="2xl" shadow="sm" border="1px solid" borderColor="gray.100" overflowX="auto">
                    <Table variant="simple">
                        <Thead bg="gray.50">
                            <Tr>
                                <Th>Client</Th>
                                <Th>Location</Th>
                                <Th>Sessions</Th>
                                <Th>Total Spent</Th>
                                <Th>Joined</Th>
                                <Th>Status</Th>
                                <Th>Actions</Th>
                            </Tr>
                        </Thead>
                        <Tbody>
                            {filteredUsers.map((u) => {
                                const isActive = u.isActive !== false;
                                return (
                                    <Tr key={u._id} _hover={{ bg: "gray.50" }}>
                                        <Td>
                                            <Text fontWeight="600" fontSize="sm">{u.name}</Text>
                                            <Text fontSize="xs" color="gray.500">{u.email}</Text>
                                            <Text fontSize="xs" color="gray.500">{u.mobileNumber}</Text>
                                        </Td>
                                        <Td>
                                            <Text fontSize="sm">{u.city}</Text>
                                            <Text fontSize="xs" color="gray.400">{u.state}</Text>
                                        </Td>
                                        <Td>
                                            <Text fontSize="sm" fontWeight="600">{u.bookingsCount} total</Text>
                                            <Text fontSize="xs" color="purple.600">{u.completedCount} completed</Text>
                                        </Td>
                                        <Td>
                                            <Text fontSize="sm" fontWeight="700" color="green.600">
                                                ₹{(u.totalSpent || 0).toLocaleString("en-IN")}
                                            </Text>
                                        </Td>
                                        <Td fontSize="xs" color="gray.600">
                                            {new Date(u.createdAt).toLocaleDateString("en-IN")}
                                        </Td>
                                        <Td>
                                            <Badge colorScheme={isActive ? "green" : "red"} rounded="full" px={2.5}>
                                                {isActive ? "Active" : "Inactive"}
                                            </Badge>
                                        </Td>
                                        <Td>
                                            <HStack spacing={1.5}>
                                                <Button size="xs" rounded="full" onClick={() => setSelectedUser(u)}>
                                                    View
                                                </Button>
                                                <Button
                                                    size="xs"
                                                    colorScheme="whatsapp"
                                                    rounded="full"
                                                    leftIcon={<Icon as={FaWhatsapp} />}
                                                    onClick={() => openWhatsApp(u)}
                                                >
                                                    Chat
                                                </Button>
                                                <Button
                                                    size="xs"
                                                    colorScheme={isActive ? "red" : "green"}
                                                    variant="outline"
                                                    rounded="full"
                                                    isLoading={togglingId === u._id}
                                                    leftIcon={<Icon as={isActive ? FaUserSlash : FaUserCheck} />}
                                                    onClick={() => handleToggleActive(u)}
                                                >
                                                    {isActive ? "Disable" : "Enable"}
                                                </Button>
                                            </HStack>
                                        </Td>
                                    </Tr>
                                );
                            })}
                        </Tbody>
                    </Table>
                </Box>
            )}

            {/* USER DETAILS MODAL */}
            <Modal isOpen={Boolean(selectedUser)} onClose={() => setSelectedUser(null)} size="xl" isCentered scrollBehavior="inside">
                <ModalOverlay backdropFilter="blur(4px)" />
                <ModalContent rounded="2xl" mx={4}>
                    <ModalHeader>Client Profile</ModalHeader>
                    <CloseButton position="absolute" right={4} top={4} onClick={() => setSelectedUser(null)} />
                    <ModalBody pb={6}>
                        {selectedUser && (
                            <VStack spacing={5} align="stretch">
                                <Box bg="gray.50" p={4} rounded="xl">
                                    <Grid templateColumns={{ base: "1fr", sm: "120px 1fr" }} gap={2} fontSize="sm">
                                        <Text fontWeight="600" color="gray.500">Full Name:</Text>
                                        <Text fontWeight="700">{selectedUser.name}</Text>

                                        <Text fontWeight="600" color="gray.500">Email:</Text>
                                        <Text>{selectedUser.email}</Text>

                                        <Text fontWeight="600" color="gray.500">Mobile:</Text>
                                        <Text>{selectedUser.mobileNumber}</Text>

                                        <Text fontWeight="600" color="gray.500">Gender / DOB:</Text>
                                        <Text textTransform="capitalize">
                                            {selectedUser.gender} • {selectedUser.dob ? new Date(selectedUser.dob).toLocaleDateString("en-IN") : "-"}
                                        </Text>

                                        <Text fontWeight="600" color="gray.500">Address:</Text>
                                        <Text>
                                            {selectedUser.address}, {selectedUser.city}, {selectedUser.state} - {selectedUser.pincode}
                                        </Text>

                                        <Text fontWeight="600" color="gray.500">Total Spent:</Text>
                                        <Text fontWeight="700" color="green.600">₹{(selectedUser.totalSpent || 0).toLocaleString("en-IN")}</Text>
                                    </Grid>
                                </Box>

                                <Box>
                                    <Heading size="xs" mb={3} color="brand.700">
                                        Booking History ({selectedUser.bookings?.length || 0})
                                    </Heading>
                                    {(selectedUser.bookings || []).length === 0 ? (
                                        <Text fontSize="sm" color="gray.400">No bookings placed yet.</Text>
                                    ) : (
                                        <VStack spacing={2.5} align="stretch">
                                            {selectedUser.bookings.map((b) => (
                                                <Flex
                                                    key={b._id}
                                                    justify="space-between"
                                                    align="center"
                                                    p={3}
                                                    bg="white"
                                                    border="1px solid"
                                                    borderColor="gray.200"
                                                    rounded="xl"
                                                >
                                                    <Box>
                                                        <Text fontSize="sm" fontWeight="700">
                                                            {b.issueType} ({b.counsellingMode})
                                                        </Text>
                                                        <Text fontSize="xs" color="gray.500">
                                                            {new Date(b.createdAt).toLocaleDateString("en-IN")} •{" "}
                                                            {b.isFree ? "Free" : `₹${b.payment?.amount || 0}`}
                                                        </Text>
                                                    </Box>
                                                    <Badge
                                                        colorScheme={
                                                            b.status === "Approved"
                                                                ? "green"
                                                                : b.status === "Completed"
                                                                ? "purple"
                                                                : b.status === "Rejected"
                                                                ? "red"
                                                                : "yellow"
                                                        }
                                                        rounded="full"
                                                    >
                                                        {b.status}
                                                    </Badge>
                                                </Flex>
                                            ))}
                                        </VStack>
                                    )}
                                </Box>
                            </VStack>
                        )}
                    </ModalBody>
                    <ModalFooter>
                        <Button rounded="full" onClick={() => setSelectedUser(null)}>Close</Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </VStack>
    );
};

export default UsersTab;
