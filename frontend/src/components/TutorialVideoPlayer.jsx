import { useEffect, useState } from "react";
import {
    Box,
    Flex,
    HStack,
    VStack,
    Text,
    Heading,
    Badge,
    Button,
    IconButton,
    Icon,
    SimpleGrid,
} from "@chakra-ui/react";
import { motion, AnimatePresence } from "framer-motion";
import {
    FaPlay,
    FaPause,
    FaRedo,
    FaCheckCircle,
    FaEnvelope,
    FaWhatsapp,
    FaVideo,
    FaCalendarAlt,
    FaStar,
    FaShieldAlt,
    FaMousePointer,
} from "react-icons/fa";
import { useLanguage } from "../context/LanguageContext";

const MotionBox = motion.create(Box);
const SCENE_DURATION_MS = 4500;

const TutorialVideoPlayer = () => {
    const { t } = useLanguage();
    const [activeScene, setActiveScene] = useState(0);
    const [isPlaying, setIsPlaying] = useState(true);

    const scenes = [
        {
            tab: t("tutorialS1Tab"),
            title: t("tutorialS1Title"),
            desc: t("tutorialS1Desc"),
            badge: "STEP 01",
        },
        {
            tab: t("tutorialS2Tab"),
            title: t("tutorialS2Title"),
            desc: t("tutorialS2Desc"),
            badge: "STEP 02",
        },
        {
            tab: t("tutorialS3Tab"),
            title: t("tutorialS3Title"),
            desc: t("tutorialS3Desc"),
            badge: "STEP 03",
        },
        {
            tab: t("tutorialS4Tab"),
            title: t("tutorialS4Title"),
            desc: t("tutorialS4Desc"),
            badge: "STEP 04",
        },
    ];

    useEffect(() => {
        if (!isPlaying) return undefined;
        const timer = setInterval(() => {
            setActiveScene((prev) => (prev + 1) % 4);
        }, SCENE_DURATION_MS);
        return () => clearInterval(timer);
    }, [isPlaying]);

    const current = scenes[activeScene];

    return (
        <Box
            bg="white"
            rounded="3xl"
            shadow="xl"
            border="1px solid"
            borderColor="teal.100"
            overflow="hidden"
            maxW="5xl"
            mx="auto"
        >
            {/* ================= TOP VIDEO CHROME BAR ================= */}
            <Flex
                bg="#0F172A"
                color="white"
                px={{ base: 4, md: 6 }}
                py={3}
                align="center"
                justify="space-between"
                gap={2}
            >
                <HStack spacing={3} minW={0}>
                    <HStack spacing={1.5} display={{ base: "none", sm: "flex" }}>
                        <Box w="10px" h="10px" rounded="full" bg="red.400" />
                        <Box w="10px" h="10px" rounded="full" bg="yellow.400" />
                        <Box w="10px" h="10px" rounded="full" bg="green.400" />
                    </HStack>
                    <Badge
                        bg="whiteAlpha.200"
                        color="teal.200"
                        rounded="full"
                        px={2.5}
                        py={0.5}
                        fontSize="10px"
                    >
                        {t("tutorialTitle")}
                    </Badge>
                </HStack>

                <HStack spacing={2}>
                    <Text fontSize="xs" color="gray.400" fontWeight="600">
                        {activeScene + 1} / 4
                    </Text>
                    <IconButton
                        aria-label={isPlaying ? t("tutorialPause") : t("tutorialPlay")}
                        icon={isPlaying ? <FaPause size={11} /> : <FaPlay size={11} />}
                        size="xs"
                        rounded="full"
                        colorScheme="teal"
                        onClick={() => setIsPlaying((p) => !p)}
                    />
                    <IconButton
                        aria-label={t("tutorialReplay")}
                        icon={<FaRedo size={11} />}
                        size="xs"
                        rounded="full"
                        variant="ghost"
                        color="gray.300"
                        _hover={{ bg: "whiteAlpha.200", color: "white" }}
                        onClick={() => {
                            setActiveScene(0);
                            setIsPlaying(true);
                        }}
                    />
                </HStack>
            </Flex>

            {/* ================= ANIMATED VIDEO STAGE ================= */}
            <Box
                bgGradient="linear(to-br, #ECFDF5, #F8FAFC, #EFF6FF)"
                px={{ base: 4, md: 10 }}
                py={{ base: 6, md: 10 }}
                minH={{ base: "340px", md: "360px" }}
                display="flex"
                alignItems="center"
                justifyContent="center"
                position="relative"
                overflow="hidden"
            >
                <AnimatePresence mode="wait">
                    <MotionBox
                        key={activeScene}
                        initial={{ opacity: 0, y: 18, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -14, scale: 0.98 }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                        w="full"
                        maxW="3xl"
                    >
                        <SimpleGrid
                            columns={{ base: 1, md: 2 }}
                            spacing={{ base: 5, md: 8 }}
                            alignItems="center"
                        >
                            {/* Left: Visual Mockup Screen */}
                            <Box
                                bg="white"
                                p={{ base: 4, md: 5 }}
                                rounded="2xl"
                                shadow="lg"
                                border="1px solid"
                                borderColor="teal.100"
                                position="relative"
                            >
                                {activeScene === 0 && <SceneOneRegister />}
                                {activeScene === 1 && <SceneTwoBook />}
                                {activeScene === 2 && <SceneThreeApproval />}
                                {activeScene === 3 && <SceneFourMeet />}
                            </Box>

                            {/* Right: Narrative Caption */}
                            <VStack align={{ base: "center", md: "start" }} textAlign={{ base: "center", md: "left" }} spacing={3}>
                                <Badge colorScheme="teal" rounded="full" px={3} py={1} fontSize="xs">
                                    {current.badge}
                                </Badge>
                                <Heading size={{ base: "md", md: "lg" }} color="gray.800" lineHeight="1.25">
                                    {current.title}
                                </Heading>
                                <Text fontSize={{ base: "sm", md: "md" }} color="gray.600" lineHeight="1.7">
                                    {current.desc}
                                </Text>
                            </VStack>
                        </SimpleGrid>
                    </MotionBox>
                </AnimatePresence>
            </Box>

            {/* ================= TIMELINE PROGRESS & SCENE TABS ================= */}
            <Box bg="white" borderTop="1px solid" borderColor="gray.100" px={{ base: 3, md: 6 }} py={4}>
                {/* 4-Segment Progress Bar */}
                <SimpleGrid columns={4} spacing={2} mb={3.5}>
                    {scenes.map((scene, idx) => {
                        const isPast = idx < activeScene;
                        const isCurrent = idx === activeScene;
                        return (
                            <Box
                                key={scene.badge}
                                h="5px"
                                bg="gray.100"
                                rounded="full"
                                overflow="hidden"
                                cursor="pointer"
                                onClick={() => setActiveScene(idx)}
                            >
                                {isPast && <Box w="100%" h="100%" bg="brand.500" />}
                                {isCurrent && (
                                    <MotionBox
                                        key={`bar-${activeScene}-${isPlaying}`}
                                        h="100%"
                                        bg="brand.500"
                                        initial={{ width: "0%" }}
                                        animate={{ width: isPlaying ? "100%" : "45%" }}
                                        transition={{
                                            duration: isPlaying ? SCENE_DURATION_MS / 1000 : 0.3,
                                            ease: "linear",
                                        }}
                                    />
                                )}
                            </Box>
                        );
                    })}
                </SimpleGrid>

                {/* Scene Switcher Pills */}
                <SimpleGrid columns={{ base: 2, sm: 4 }} spacing={2}>
                    {scenes.map((scene, idx) => {
                        const active = idx === activeScene;
                        return (
                            <Button
                                key={scene.badge}
                                size="xs"
                                py={4}
                                rounded="xl"
                                variant={active ? "primary" : "ghost"}
                                bg={active ? undefined : "gray.50"}
                                color={active ? "white" : "gray.600"}
                                fontWeight={active ? "700" : "600"}
                                onClick={() => setActiveScene(idx)}
                            >
                                {scene.tab}
                            </Button>
                        );
                    })}
                </SimpleGrid>
            </Box>
        </Box>
    );
};

/* ================= ANIMATED MOCKUP SCENES ================= */

const SceneOneRegister = () => (
    <VStack align="stretch" spacing={3}>
        <HStack justify="space-between">
            <Text fontSize="xs" fontWeight="700" color="brand.700">Create Account</Text>
            <Badge colorScheme="teal" fontSize="9px" rounded="full">Step 3 of 3</Badge>
        </HStack>
        <Box bg="gray.50" p={2.5} rounded="lg" border="1px solid" borderColor="gray.200">
            <Text fontSize="10px" color="gray.400">Email</Text>
            <Text fontSize="xs" fontWeight="600" color="gray.700">client@example.com</Text>
        </Box>
        <MotionBox
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.35, duration: 0.35 }}
            bg="teal.50"
            p={3}
            rounded="xl"
            border="1px dashed"
            borderColor="brand.400"
            textAlign="center"
        >
            <Text fontSize="10px" fontWeight="700" color="brand.700" mb={1.5}>
                6-DIGIT EMAIL OTP
            </Text>
            <HStack justify="center" spacing={1.5}>
                {["4", "8", "2", "9", "1", "6"].map((digit, i) => (
                    <MotionBox
                        key={digit + i}
                        initial={{ y: -6, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.5 + i * 0.12 }}
                        w="24px"
                        h="28px"
                        bg="white"
                        rounded="md"
                        border="1px solid"
                        borderColor="teal.300"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        fontSize="xs"
                        fontWeight="800"
                        color="brand.700"
                    >
                        {digit}
                    </MotionBox>
                ))}
            </HStack>
        </MotionBox>
        <MotionBox
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4 }}
        >
            <HStack justify="center" color="green.600" fontSize="xs" fontWeight="700">
                <Icon as={FaCheckCircle} />
                <Text>Verified & Ready</Text>
            </HStack>
        </MotionBox>
    </VStack>
);

const SceneTwoBook = () => (
    <VStack align="stretch" spacing={2.5} position="relative">
        <HStack justify="space-between">
            <Text fontSize="xs" fontWeight="700" color="brand.700">Book Counselling</Text>
            <Badge colorScheme="green" fontSize="9px" rounded="full">1st Session FREE</Badge>
        </HStack>
        <HStack spacing={2}>
            <Box flex="1" bg="teal.50" p={2} rounded="lg" border="1px solid" borderColor="teal.300">
                <Text fontSize="10px" color="gray.500">Issue</Text>
                <Text fontSize="xs" fontWeight="700" color="brand.800">Partner Issue</Text>
            </Box>
            <Box flex="1" bg="blue.50" p={2} rounded="lg" border="1px solid" borderColor="blue.200">
                <Text fontSize="10px" color="gray.500">Mode</Text>
                <Text fontSize="xs" fontWeight="700" color="blue.700">Online (Meet)</Text>
            </Box>
        </HStack>
        <HStack bg="gray.50" p={2} rounded="lg" border="1px solid" borderColor="gray.200" spacing={2}>
            <Icon as={FaShieldAlt} color="brand.600" boxSize={3.5} />
            <Text fontSize="11px" color="gray.600" fontWeight="600">
                ID Proof Uploaded (Confidential)
            </Text>
        </HStack>
        <MotionBox
            animate={{ scale: [1, 0.96, 1] }}
            transition={{ delay: 1.1, duration: 0.4 }}
            bg="brand.600"
            color="white"
            py={2}
            rounded="full"
            textAlign="center"
            fontSize="xs"
            fontWeight="700"
            position="relative"
        >
            Submit Booking Request
            <MotionBox
                position="absolute"
                right="22px"
                bottom="-8px"
                color="gray.800"
                initial={{ x: 18, y: 14, opacity: 0 }}
                animate={{ x: 0, y: 0, opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.45 }}
            >
                <Icon as={FaMousePointer} boxSize={4} />
            </MotionBox>
        </MotionBox>
    </VStack>
);

const SceneThreeApproval = () => (
    <VStack align="stretch" spacing={3}>
        <HStack justify="space-between">
            <Text fontSize="xs" fontWeight="700" color="brand.700">Instant Alerts</Text>
            <Badge colorScheme="green" fontSize="9px" rounded="full">Approved ✓</Badge>
        </HStack>
        <MotionBox
            initial={{ x: -16, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.25 }}
            bg="teal.50"
            p={3}
            rounded="xl"
            border="1px solid"
            borderColor="teal.200"
        >
            <HStack spacing={2.5}>
                <Flex w={8} h={8} rounded="lg" bg="brand.600" color="white" align="center" justify="center" flexShrink={0}>
                    <Icon as={FaEnvelope} boxSize={3.5} />
                </Flex>
                <Box>
                    <Text fontSize="xs" fontWeight="700" color="gray.800">Sarthi Approval Email</Text>
                    <Text fontSize="10px" color="gray.600">Pick your convenient slot from Dashboard</Text>
                </Box>
            </HStack>
        </MotionBox>
        <MotionBox
            initial={{ x: 16, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.7 }}
            bg="#ECFDF5"
            p={3}
            rounded="xl"
            border="1px solid"
            borderColor="green.200"
        >
            <HStack spacing={2.5}>
                <Flex w={8} h={8} rounded="lg" bg="#25D366" color="white" align="center" justify="center" flexShrink={0}>
                    <Icon as={FaWhatsapp} boxSize={4} />
                </Flex>
                <Box>
                    <Text fontSize="xs" fontWeight="700" color="gray.800">WhatsApp Confirmation</Text>
                    <Text fontSize="10px" color="gray.600">Instant notification & direct support</Text>
                </Box>
            </HStack>
        </MotionBox>
    </VStack>
);

const SceneFourMeet = () => (
    <VStack align="stretch" spacing={2.5}>
        <HStack justify="space-between">
            <HStack spacing={1.5}>
                <Icon as={FaCalendarAlt} color="brand.600" boxSize={3.5} />
                <Text fontSize="xs" fontWeight="700" color="brand.700">Calendly + Google Meet</Text>
            </HStack>
            <Badge colorScheme="purple" fontSize="9px" rounded="full">10:00 AM IST</Badge>
        </HStack>
        <SimpleGrid columns={4} spacing={1.5}>
            {["9:00", "10:00", "11:30", "4:00"].map((slot, i) => (
                <MotionBox
                    key={slot}
                    animate={i === 1 ? { scale: [1, 1.07, 1] } : {}}
                    transition={{ delay: 0.6, duration: 0.4 }}
                    py={1.5}
                    rounded="lg"
                    textAlign="center"
                    fontSize="10px"
                    fontWeight="700"
                    bg={i === 1 ? "brand.600" : "gray.50"}
                    color={i === 1 ? "white" : "gray.600"}
                    border="1px solid"
                    borderColor={i === 1 ? "brand.600" : "gray.200"}
                >
                    {slot}
                </MotionBox>
            ))}
        </SimpleGrid>
        <MotionBox
            initial={{ y: 8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.9 }}
            bg="green.500"
            color="white"
            py={2}
            rounded="full"
            textAlign="center"
            fontSize="xs"
            fontWeight="700"
        >
            <HStack justify="center" spacing={1.5}>
                <Icon as={FaVideo} />
                <Text>Join Google Meet Session</Text>
            </HStack>
        </MotionBox>
        <HStack justify="center" spacing={1} pt={0.5} color="#D97706" fontSize="10px" fontWeight="700">
            <Icon as={FaStar} />
            <Text>Share 5-Star Feedback After Session</Text>
        </HStack>
    </VStack>
);

export default TutorialVideoPlayer;
