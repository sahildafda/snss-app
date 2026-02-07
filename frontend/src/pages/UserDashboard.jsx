// pages/UserDashboard.jsx
import {
    Box,
    Heading,
    Text,
    Button,
    SimpleGrid,
    VStack
} from "@chakra-ui/react";
import Navbar from "../components/Navbar";
import OfferCard from "../components/OfferCard";
import SessionTable from "../components/SessionTable";
import ResourceCard from "../components/ResourceCard";
import { useNavigate } from "react-router-dom";

const UserDashboard = () => {
    const navigate = useNavigate();
    const user = { name: "Rohan" };

    const sessions = [
        {
            date: "Oct 24, 2024",
            time: "04:30 PM",
            counselor: "Dr. Priya Sharma",
            type: "Relationship Therapy",
            status: "Completed"
        }
    ];

    return (
        <Box bg="gray.50" minH="100vh">
            <Navbar user={user} />

            <Box
                maxW="7xl"
                mx="auto"
                px={{ base: 4, md: 6 }}   // responsive padding
                mt={{ base: 4, md: 8 }}
            >
                {/* Welcome Section */}
                <VStack align="start" spacing={2}>
                    <Heading size={{ base: "md", md: "lg" }}>
                        Welcome back, {user.name}
                    </Heading>
                    <Text color="teal.500" fontSize={{ base: "sm", md: "md" }}>
                        Your path to emotional harmony continues here.
                    </Text>
                </VStack>

                {/* Offer Card */}
                <Box mt={{ base: 6, md: 8 }}>
                    <OfferCard />
                </Box>

                {/* Book Session CTA */}
                <Box
                    textAlign="center"
                    mt={{ base: 8, md: 10 }}
                >
                    <Button
                        colorScheme="teal"
                        size={{ base: "md", md: "lg" }}
                        rounded="full"
                        px={{ base: 8, md: 10 }}
                        w={{ base: "100%", sm: "auto" }} // full width on mobile
                        onClick={() => navigate("/user/book-slot")}
                    >
                        📅 Book a New Session
                    </Button>

                    <Text
                        fontSize="sm"
                        color="gray.500"
                        mt={2}
                    >
                        Next available slot: Tomorrow, 10:00 AM
                    </Text>
                </Box>

                {/* Sessions */}
                <Box mt={{ base: 8, md: 10 }}>
                    <SessionTable sessions={sessions} />
                </Box>

                {/* Optional Resources Section */}
                <SimpleGrid
                    columns={{ base: 1, md: 3 }}
                    spacing={6}
                    mt={{ base: 8, md: 10 }}
                >
                    <ResourceCard
                        title="Healing Articles"
                        desc="Curated insights on emotional wellbeing."
                    />
                    <ResourceCard
                        title="Self-Care Tools"
                        desc="Exercises to manage stress and anxiety."
                    />
                    <ResourceCard
                        title="Support Groups"
                        desc="Connect with others on a similar journey."
                    />
                </SimpleGrid>
            </Box>
        </Box>
    );
};

export default UserDashboard;