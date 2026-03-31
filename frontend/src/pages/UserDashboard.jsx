// pages/UserDashboard.jsx
import {
    Box,
    Heading,
    Text,
    Button,
    VStack,
    HStack,
    Divider,
    Spinner,
    Center,
    Badge,
    useToast,
} from "@chakra-ui/react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import OfferCard from "../components/OfferCard";
import SessionTable from "../components/SessionTable";
import api from "../services/api";
import Footer from "../components/Footer";

const MotionBox = motion(Box);

const fadeUp = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0 },
};

const UserDashboard = () => {
    const navigate = useNavigate();
    const storedUser = localStorage.getItem("user");
    const user = storedUser ? JSON.parse(storedUser) : null;

    const toast = useToast();

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    // ================= FETCH BOOKINGS =================
    useEffect(() => {
        const token = localStorage.getItem("token");
        const storedUser = localStorage.getItem("user");

        if (!token || !storedUser) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            navigate("/login", { replace: true });
            return;
        }

        const fetchBookings = async () => {
            try {
                const res = await api.get("/bookings", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (res.data.success) {
                    res.data.bookings = res.data.bookings.filter(b => b.user._id === user.id);

                    setBookings(res.data.bookings);
                } else {
                    toast({
                        title: "Failed to fetch bookings",
                        description: res.data.message || "Something went wrong",
                        status: "error",
                        position: "top",
                    });
                }
            } catch (error) {
                if (error.response?.status === 401) {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    navigate("/login", { replace: true });
                }
            } finally {
                setLoading(false);
            }
        };

        fetchBookings();
    }, [navigate, toast]);


    // ================= DERIVED DATA =================
    const sessions = bookings.map((b) => ({
        date: new Date(b.createdAt).toLocaleDateString(),
        time: new Date(b.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
        }),
        counselor: b.counsellorName || "Assigned Soon",
        type: b.issueType,
        status: b.status || "Pending",
    }));

    const upcomingSession = bookings.find(
        (b) => b.status === "Approved"
    );

    return (
        <Box position="relative" bg="#f7fafc" minH="100vh" overflow="hidden">

            {/* ===== BACKGROUND BLUR ===== */}
            <Box
                position="absolute"
                top="-100px"
                left="-100px"
                w="300px"
                h="300px"
                bg="teal.200"
                filter="blur(120px)"
                opacity="0.3"
                borderRadius="full"
            />

            <Box
                position="absolute"
                bottom="-120px"
                right="-120px"
                w="350px"
                h="350px"
                bg="purple.200"
                filter="blur(140px)"
                opacity="0.25"
                borderRadius="full"
            />

            <Navbar user={user} />

            <Box maxW="7xl" mx="auto" px={{ base: 4, md: 6 }} py={8}>

                {/* ================= HERO ================= */}
                <MotionBox
                    variants={fadeUp}
                    initial="hidden"
                    animate="visible"
                    transition={{ duration: 0.6 }}
                    bg="whiteAlpha.700"
                    backdropFilter="blur(10px)"
                    p={{ base: 6, md: 8 }}
                    rounded="3xl"
                    shadow="lg"
                >
                    <HStack
                        flexDirection={["column", "row"]}
                        spacing={6}
                        justify="space-between"
                        w="full"
                    >
                        <VStack align="start">
                            <Heading size="lg">
                                Welcome back, {user.name} 🌿
                            </Heading>

                            {upcomingSession && (
                                <Badge colorScheme="teal">
                                    Upcoming Session Approved
                                </Badge>
                            )}
                        </VStack>

                        <Button
                            size="lg"
                            bgGradient="linear(to-r, teal.400, teal.500)"
                            color="white"
                            rounded="full"
                            px={10}
                            onClick={() => navigate("/user/book-slot")}
                        >
                            Book a New Session
                        </Button>
                    </HStack>
                </MotionBox>

                <Divider my={4} />

                {/* ================= OFFER ================= */}
                <OfferCard />

                {/* ================= SESSION TABLE ================= */}
                <Box mt={12}>
                    {loading ? (
                        <Center py={10}>
                            <Spinner size="lg" color="teal.500" />
                        </Center>
                    ) : sessions.length === 0 ? (
                        <Center py={10}>
                            <Text color="gray.500">
                                No sessions booked yet.
                            </Text>
                        </Center>
                    ) : (
                        <SessionTable sessions={sessions} />
                    )}
                </Box>

                {/* ================= AFFIRMATION ================= */}
                <MotionBox
                    variants={fadeUp}
                    initial="hidden"
                    animate="visible"
                    transition={{ delay: 0.4, duration: 0.6 }}
                    mt={16}
                    bg="whiteAlpha.800"
                    backdropFilter="blur(6px)"
                    p={8}
                    rounded="3xl"
                    textAlign="center"
                    shadow="md"
                >
                    <Text fontSize="lg" fontStyle="italic" color="gray.600">
                        “Empathy turns conversations into connection.”
                    </Text>
                </MotionBox>
            </Box>

            {/* Footer */}
            <Footer />
        </Box>
    );
};

export default UserDashboard;