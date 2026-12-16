import {
    Box,
    SimpleGrid,
    Heading,
    Text,
    HStack,
    VStack,
    Progress,
    Badge,
    Flex,
    Icon,
    Button,
    Tooltip,
    Divider,
} from "@chakra-ui/react";
import {
    FaUsers,
    FaRupeeSign,
    FaCalendarCheck,
    FaChartLine,
    FaLaptop,
    FaBuilding,
    FaArrowRight,
    FaClock,
    FaVideo,
    FaWhatsapp,
    FaStar,
} from "react-icons/fa";
import { useLanguage } from "../../context/LanguageContext";

const getISTDateKey = (dateInput = new Date()) => {
    const d = new Date(dateInput);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
};

const MetricCard = ({ title, value, subtext, icon, accent = "brand.600", bgIcon = "teal.50" }) => (
    <Box
        bg="white"
        p={{ base: 4, md: 5 }}
        rounded="2xl"
        shadow="sm"
        border="1px solid"
        borderColor="gray.100"
    >
        <Flex justify="space-between" align="start">
            <Box>
                <Text fontSize="xs" fontWeight="700" color="gray.500" textTransform="uppercase">
                    {title}
                </Text>
                <Text fontSize={{ base: "2xl", md: "3xl" }} fontWeight="800" color={accent} mt={1}>
                    {value}
                </Text>
                {subtext && (
                    <Text fontSize="xs" color="gray.500" mt={1}>
                        {subtext}
                    </Text>
                )}
            </Box>
            <Flex
                w={11}
                h={11}
                rounded="xl"
                bg={bgIcon}
                color={accent}
                align="center"
                justify="center"
                flexShrink={0}
            >
                <Icon as={icon} boxSize={5} />
            </Flex>
        </Flex>
    </Box>
);

const OverviewAnalyticsTab = ({ overview, sessions = [], onSwitchTab }) => {
    const { t } = useLanguage();
    if (!overview) return null;

    const { userStats, bookingStats, analytics, activities } = overview;
    const maxTrendBookings = Math.max(
        1,
        ...(analytics?.monthlyTrend || []).map((m) => m.bookings)
    );
    const totalBookings = bookingStats?.totalBookings || 1;
    const totalUsers = userStats?.totalUsers || 1;

    const todayKey = getISTDateKey(new Date());
    const todaysMeetings = (sessions || [])
        .filter(
            (s) =>
                s.status === "Approved" &&
                s.scheduledDateTime &&
                getISTDateKey(s.scheduledDateTime) === todayKey
        )
        .sort((a, b) => new Date(a.scheduledDateTime) - new Date(b.scheduledDateTime));

    return (
        <VStack spacing={6} align="stretch">
            {/* ================= TODAY'S MEETINGS SPOTLIGHT ================= */}
            <Box
                bg={todaysMeetings.length > 0 ? "teal.50" : "white"}
                border="1px solid"
                borderColor={todaysMeetings.length > 0 ? "brand.300" : "gray.100"}
                p={{ base: 4, md: 5 }}
                rounded="2xl"
                shadow="sm"
            >
                <Flex justify="space-between" align="center" mb={todaysMeetings.length > 0 ? 4 : 0} wrap="wrap" gap={2}>
                    <HStack spacing={2.5}>
                        <Flex w={9} h={9} rounded="xl" bg="brand.600" color="white" align="center" justify="center">
                            <Icon as={FaClock} />
                        </Flex>
                        <Box>
                            <Heading size="sm" color="gray.800">{t("todaysMeetingsTitle")}</Heading>
                            <Text fontSize="xs" color="gray.500">
                                {todaysMeetings.length > 0
                                    ? `${todaysMeetings.length} session(s) scheduled for today (${todayKey})`
                                    : t("noMeetingsToday")}
                            </Text>
                        </Box>
                    </HStack>
                    {todaysMeetings.length > 0 && (
                        <Badge colorScheme="teal" rounded="full" px={3} py={1}>
                            {todaysMeetings.length} TODAY
                        </Badge>
                    )}
                </Flex>

                {todaysMeetings.length > 0 && (
                    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={3}>
                        {todaysMeetings.map((m) => {
                            const rawPhone = (m.user?.mobileNumber || "").replace(/\D/g, "");
                            const waPhone = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;
                            const timeLabel = new Date(m.scheduledDateTime).toLocaleTimeString("en-IN", {
                                timeZone: "Asia/Kolkata",
                                hour: "2-digit",
                                minute: "2-digit",
                            });
                            return (
                                <Flex
                                    key={m._id}
                                    bg="white"
                                    p={3.5}
                                    rounded="xl"
                                    border="1px solid"
                                    borderColor="teal.100"
                                    justify="space-between"
                                    align="center"
                                    gap={3}
                                >
                                    <Box minW={0}>
                                        <HStack spacing={2}>
                                            <Badge colorScheme="teal" rounded="full">{timeLabel} IST</Badge>
                                            <Badge colorScheme={m.counsellingMode === "Online" ? "blue" : "orange"} rounded="full">
                                                {m.counsellingMode}
                                            </Badge>
                                        </HStack>
                                        <Text fontSize="sm" fontWeight="700" mt={1} noOfLines={1}>
                                            {m.user?.name} — {m.issueType}
                                        </Text>
                                        <Text fontSize="xs" color="gray.500">{m.user?.mobileNumber}</Text>
                                    </Box>
                                    <HStack spacing={1.5} flexShrink={0}>
                                        {waPhone && (
                                            <Button
                                                as="a"
                                                href={`https://wa.me/${waPhone}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                size="xs"
                                                colorScheme="whatsapp"
                                                rounded="full"
                                            >
                                                <Icon as={FaWhatsapp} />
                                            </Button>
                                        )}
                                        {m.meetingLink && (
                                            <Button
                                                as="a"
                                                href={m.meetingLink}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                size="xs"
                                                colorScheme="green"
                                                rounded="full"
                                                leftIcon={<Icon as={FaVideo} />}
                                            >
                                                Join
                                            </Button>
                                        )}
                                    </HStack>
                                </Flex>
                            );
                        })}
                    </SimpleGrid>
                )}
            </Box>

            {/* ================= EXECUTIVE KPI ROW ================= */}
            <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} spacing={4}>
                <MetricCard
                    title={t("totalUsers")}
                    value={userStats?.totalUsers ?? 0}
                    subtext={`+${userStats?.newUsersThisMonth ?? 0} this month • ${userStats?.activeUsers ?? 0} active`}
                    icon={FaUsers}
                    accent="brand.600"
                    bgIcon="teal.50"
                />
                <MetricCard
                    title={t("totalRevenue")}
                    value={`₹${(bookingStats?.totalRevenue ?? 0).toLocaleString("en-IN")}`}
                    subtext={`₹${(bookingStats?.revenueThisMonth ?? 0).toLocaleString("en-IN")} this month • ${bookingStats?.paidCount ?? 0} paid`}
                    icon={FaRupeeSign}
                    accent="green.600"
                    bgIcon="green.50"
                />
                <MetricCard
                    title={t("totalSessions")}
                    value={bookingStats?.totalBookings ?? 0}
                    subtext={`${bookingStats?.pendingCount ?? 0} pending • ${bookingStats?.completedCount ?? 0} completed`}
                    icon={FaCalendarCheck}
                    accent="purple.600"
                    bgIcon="purple.50"
                />
                <MetricCard
                    title={t("approvalCompletion")}
                    value={`${bookingStats?.approvalRate ?? 0}%`}
                    subtext={
                        bookingStats?.feedbackCount > 0
                            ? `⭐ ${bookingStats.averageRating}/5 (${bookingStats.feedbackCount} reviews)`
                            : `${bookingStats?.onlineCount ?? 0} Online • ${bookingStats?.offlineCount ?? 0} Offline`
                    }
                    icon={bookingStats?.feedbackCount > 0 ? FaStar : FaChartLine}
                    accent="orange.500"
                    bgIcon="orange.50"
                />
            </SimpleGrid>

            {/* ================= TREND & ISSUE BREAKDOWN ================= */}
            <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6}>
                {/* 6-Month Trend */}
                <Box bg="white" p={{ base: 5, md: 6 }} rounded="2xl" shadow="sm" border="1px solid" borderColor="gray.100">
                    <Flex justify="space-between" align="center" mb={5}>
                        <Box>
                            <Heading size="sm" color="gray.800">6-Month Activity Trend</Heading>
                            <Text fontSize="xs" color="gray.500">Monthly bookings & new registrations</Text>
                        </Box>
                        <Badge colorScheme="teal" rounded="full" px={3}>Last 6 Months</Badge>
                    </Flex>

                    <Flex align="flex-end" justify="space-between" h="190px" pt={6} pb={2} gap={3}>
                        {(analytics?.monthlyTrend || []).map((m) => {
                            const barHeight = Math.max(10, Math.round((m.bookings / maxTrendBookings) * 130));
                            return (
                                <Tooltip
                                    key={m.label}
                                    label={`${m.label}: ${m.bookings} sessions, ${m.users} new users, ₹${m.revenue.toLocaleString("en-IN")}`}
                                    hasArrow
                                >
                                    <VStack flex="1" spacing={1.5} justify="flex-end" h="full" cursor="pointer">
                                        <Text fontSize="xs" fontWeight="700" color="brand.700">
                                            {m.bookings}
                                        </Text>
                                        <Box
                                            w="full"
                                            maxW="42px"
                                            h={`${barHeight}px`}
                                            bgGradient="linear(to-t, brand.600, teal.300)"
                                            roundedTop="lg"
                                            transition="all 0.3s ease"
                                            _hover={{ opacity: 0.85, transform: "scaleY(1.04)" }}
                                        />
                                        <Text fontSize="11px" fontWeight="600" color="gray.500">
                                            {m.label}
                                        </Text>
                                    </VStack>
                                </Tooltip>
                            );
                        })}
                    </Flex>
                    <Divider my={3} />
                    <HStack justify="space-between" fontSize="xs" color="gray.500">
                        <Text>Hover any bar for revenue & user signup details</Text>
                        <Text fontWeight="600" color="brand.600">
                            Free Sessions: {bookingStats?.freeCount ?? 0}
                        </Text>
                    </HStack>
                </Box>

                {/* Issue Breakdown */}
                <Box bg="white" p={{ base: 5, md: 6 }} rounded="2xl" shadow="sm" border="1px solid" borderColor="gray.100">
                    <Heading size="sm" color="gray.800" mb={1}>Sessions by Issue Category</Heading>
                    <Text fontSize="xs" color="gray.500" mb={5}>
                        Distribution of client concerns across all requests
                    </Text>

                    <VStack spacing={4} align="stretch">
                        {(analytics?.bookingsByIssueType || []).length === 0 ? (
                            <Text fontSize="sm" color="gray.400">No session data yet.</Text>
                        ) : (
                            analytics.bookingsByIssueType.map((item) => {
                                const pct = Math.round((item.count / totalBookings) * 100);
                                return (
                                    <Box key={item.issueType}>
                                        <Flex justify="space-between" fontSize="sm" mb={1.5}>
                                            <Text fontWeight="600" color="gray.700">{item.issueType}</Text>
                                            <Text fontWeight="700" color="brand.700">
                                                {item.count} <Text as="span" color="gray.400" fontWeight="500">({pct}%)</Text>
                                            </Text>
                                        </Flex>
                                        <Progress
                                            value={pct}
                                            size="sm"
                                            rounded="full"
                                            colorScheme="teal"
                                            bg="gray.100"
                                        />
                                    </Box>
                                );
                            })
                        )}
                    </VStack>
                </Box>
            </SimpleGrid>

            {/* ================= DEMOGRAPHICS & MODES ================= */}
            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6}>
                {/* Mode & Offer Split */}
                <Box bg="white" p={5} rounded="2xl" shadow="sm" border="1px solid" borderColor="gray.100">
                    <Heading size="sm" mb={4}>Counselling Modes</Heading>
                    <VStack spacing={3.5} align="stretch">
                        <Flex align="center" justify="space-between" p={3} bg="blue.50" rounded="xl">
                            <HStack>
                                <Icon as={FaLaptop} color="blue.600" />
                                <Text fontSize="sm" fontWeight="600">Online (Google Meet)</Text>
                            </HStack>
                            <Badge colorScheme="blue" rounded="full" px={2.5}>{bookingStats?.onlineCount ?? 0}</Badge>
                        </Flex>
                        <Flex align="center" justify="space-between" p={3} bg="orange.50" rounded="xl">
                            <HStack>
                                <Icon as={FaBuilding} color="orange.600" />
                                <Text fontSize="sm" fontWeight="600">Offline (Navsari Office)</Text>
                            </HStack>
                            <Badge colorScheme="orange" rounded="full" px={2.5}>{bookingStats?.offlineCount ?? 0}</Badge>
                        </Flex>
                    </VStack>
                </Box>

                {/* Gender Demographics */}
                <Box bg="white" p={5} rounded="2xl" shadow="sm" border="1px solid" borderColor="gray.100">
                    <Heading size="sm" mb={4}>Client Demographics</Heading>
                    <VStack spacing={3} align="stretch">
                        {[
                            { label: "Male", count: userStats?.usersByGender?.male ?? 0, color: "teal" },
                            { label: "Female", count: userStats?.usersByGender?.female ?? 0, color: "pink" },
                            { label: "Other", count: userStats?.usersByGender?.other ?? 0, color: "purple" },
                        ].map((g) => {
                            const pct = Math.round((g.count / totalUsers) * 100);
                            return (
                                <Box key={g.label}>
                                    <Flex justify="space-between" fontSize="xs" mb={1}>
                                        <Text fontWeight="600">{g.label}</Text>
                                        <Text fontWeight="700">{g.count} ({pct}%)</Text>
                                    </Flex>
                                    <Progress value={pct} size="xs" rounded="full" colorScheme={g.color} />
                                </Box>
                            );
                        })}
                    </VStack>
                </Box>

                {/* Top Cities */}
                <Box bg="white" p={5} rounded="2xl" shadow="sm" border="1px solid" borderColor="gray.100">
                    <Heading size="sm" mb={4}>Top Client Cities</Heading>
                    <VStack spacing={2.5} align="stretch">
                        {(userStats?.topCities || []).length === 0 ? (
                            <Text fontSize="sm" color="gray.400">No city data yet.</Text>
                        ) : (
                            userStats.topCities.map((c) => (
                                <Flex
                                    key={c.city}
                                    justify="space-between"
                                    align="center"
                                    py={1.5}
                                    px={3}
                                    bg="gray.50"
                                    rounded="lg"
                                >
                                    <Text fontSize="sm" fontWeight="600" color="gray.700" textTransform="capitalize">
                                        {c.city}
                                    </Text>
                                    <Badge colorScheme="teal" rounded="full">{c.count} users</Badge>
                                </Flex>
                            ))
                        )}
                    </VStack>
                </Box>
            </SimpleGrid>

            {/* ================= RECENT ACTIVITIES SNAPSHOT ================= */}
            <Box bg="white" p={{ base: 5, md: 6 }} rounded="2xl" shadow="sm" border="1px solid" borderColor="gray.100">
                <Flex justify="space-between" align="center" mb={4}>
                    <Box>
                        <Heading size="sm">Recent Platform Activity</Heading>
                        <Text fontSize="xs" color="gray.500">Latest registrations and booking updates</Text>
                    </Box>
                    <Button
                        size="xs"
                        variant="ghost"
                        colorScheme="teal"
                        rightIcon={<Icon as={FaArrowRight} />}
                        onClick={() => onSwitchTab(3)}
                    >
                        View All
                    </Button>
                </Flex>

                <VStack spacing={2.5} align="stretch">
                    {(activities || []).slice(0, 6).map((act) => (
                        <Flex
                            key={act.id}
                            justify="space-between"
                            align={{ base: "start", sm: "center" }}
                            direction={{ base: "column", sm: "row" }}
                            gap={2}
                            p={3}
                            bg="#F8FAFC"
                            rounded="xl"
                            border="1px solid"
                            borderColor="gray.100"
                        >
                            <Box>
                                <HStack spacing={2}>
                                    <Badge
                                        colorScheme={
                                            act.status === "Approved" || act.status === "Active"
                                                ? "green"
                                                : act.status === "Rejected" || act.status === "Inactive"
                                                ? "red"
                                                : act.status === "Completed"
                                                ? "purple"
                                                : "yellow"
                                        }
                                        rounded="full"
                                        fontSize="10px"
                                    >
                                        {act.title}
                                    </Badge>
                                </HStack>
                                <Text fontSize="sm" color="gray.700" mt={1}>
                                    {act.description}
                                </Text>
                            </Box>
                            <Text fontSize="xs" color="gray.400" flexShrink={0}>
                                {new Date(act.timestamp).toLocaleString("en-IN", {
                                    dateStyle: "medium",
                                    timeStyle: "short",
                                })}
                            </Text>
                        </Flex>
                    ))}
                </VStack>
            </Box>
        </VStack>
    );
};

export default OverviewAnalyticsTab;
