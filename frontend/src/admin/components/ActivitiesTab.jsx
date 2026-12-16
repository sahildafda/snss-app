import {
    Box,
    Heading,
    Text,
    VStack,
    HStack,
    Badge,
    Flex,
    Input,
    Button,
    Icon,
} from "@chakra-ui/react";
import { useMemo, useState } from "react";
import {
    FaUserPlus,
    FaCalendarPlus,
    FaCheckCircle,
    FaTimesCircle,
    FaFlagCheckered,
} from "react-icons/fa";
import { useLanguage } from "../../context/LanguageContext";

const CATEGORY_OPTIONS = [
    { key: "all", label: "All Activity" },
    { key: "registration", label: "Registrations" },
    { key: "booking", label: "Bookings" },
    { key: "approved", label: "Approved" },
    { key: "completed", label: "Completed" },
    { key: "rejected", label: "Rejected" },
];

const getActivityStyle = (category) => {
    switch (category) {
        case "registration":
            return { icon: FaUserPlus, color: "blue.600", bg: "blue.50", badge: "blue" };
        case "approved":
            return { icon: FaCheckCircle, color: "green.600", bg: "green.50", badge: "green" };
        case "completed":
            return { icon: FaFlagCheckered, color: "purple.600", bg: "purple.50", badge: "purple" };
        case "rejected":
            return { icon: FaTimesCircle, color: "red.600", bg: "red.50", badge: "red" };
        default:
            return { icon: FaCalendarPlus, color: "orange.500", bg: "orange.50", badge: "orange" };
    }
};

const ActivitiesTab = ({ activities }) => {
    const { t } = useLanguage();
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [search, setSearch] = useState("");

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return (activities || []).filter((a) => {
            const matchCat = categoryFilter === "all" || a.category === categoryFilter;
            const matchSearch =
                !q ||
                a.userName?.toLowerCase().includes(q) ||
                a.description?.toLowerCase().includes(q) ||
                a.title?.toLowerCase().includes(q);
            return matchCat && matchSearch;
        });
    }, [activities, categoryFilter, search]);

    return (
        <VStack spacing={5} align="stretch">
            <Box>
                <Heading size="md">{t("activityLog")}</Heading>
                <Text fontSize="xs" color="gray.500">
                    Real-time audit trail of user signups, session bookings, approvals, and completions.
                </Text>
            </Box>

            <Box bg="white" p={4} rounded="2xl" shadow="sm" border="1px solid" borderColor="gray.100">
                <VStack align="stretch" spacing={3}>
                    <HStack wrap="wrap" gap={2}>
                        {CATEGORY_OPTIONS.map((opt) => (
                            <Button
                                key={opt.key}
                                size="xs"
                                rounded="full"
                                variant={categoryFilter === opt.key ? "primary" : "outline"}
                                onClick={() => setCategoryFilter(opt.key)}
                            >
                                {opt.label}
                            </Button>
                        ))}
                    </HStack>
                    <Input
                        placeholder="Filter activities by client name or event..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </VStack>
            </Box>

            <Box bg="white" p={{ base: 4, md: 6 }} rounded="2xl" shadow="sm" border="1px solid" borderColor="gray.100">
                {filtered.length === 0 ? (
                    <Text textAlign="center" color="gray.400" py={8}>
                        No matching activities found.
                    </Text>
                ) : (
                    <VStack spacing={3.5} align="stretch">
                        {filtered.map((item) => {
                            const style = getActivityStyle(item.category);
                            return (
                                <Flex
                                    key={item.id}
                                    p={3.5}
                                    rounded="xl"
                                    bg="#F8FAFC"
                                    border="1px solid"
                                    borderColor="gray.100"
                                    justify="space-between"
                                    align={{ base: "start", sm: "center" }}
                                    direction={{ base: "column", sm: "row" }}
                                    gap={3}
                                >
                                    <HStack spacing={3.5} align="start">
                                        <Flex
                                            w={9}
                                            h={9}
                                            rounded="xl"
                                            bg={style.bg}
                                            color={style.color}
                                            align="center"
                                            justify="center"
                                            flexShrink={0}
                                            mt={0.5}
                                        >
                                            <Icon as={style.icon} boxSize={4} />
                                        </Flex>
                                        <Box>
                                            <HStack spacing={2} mb={0.5}>
                                                <Text fontSize="sm" fontWeight="700" color="gray.800">
                                                    {item.title}
                                                </Text>
                                                <Badge colorScheme={style.badge} rounded="full" fontSize="10px">
                                                    {item.status}
                                                </Badge>
                                            </HStack>
                                            <Text fontSize="xs" color="gray.600">
                                                {item.description}
                                            </Text>
                                        </Box>
                                    </HStack>

                                    <Text fontSize="xs" color="gray.400" flexShrink={0} pl={{ base: 12, sm: 0 }}>
                                        {new Date(item.timestamp).toLocaleString("en-IN", {
                                            dateStyle: "medium",
                                            timeStyle: "short",
                                        })}
                                    </Text>
                                </Flex>
                            );
                        })}
                    </VStack>
                )}
            </Box>
        </VStack>
    );
};

export default ActivitiesTab;
