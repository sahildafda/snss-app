import {
    Box,
    Flex,
    VStack,
    HStack,
    Text,
    Button,
    Heading,
    Image,
    Container,
    SimpleGrid,
    Icon,
    Avatar,
    Badge,
    Accordion,
    AccordionItem,
    AccordionButton,
    AccordionPanel,
    AccordionIcon,
    Input,
    Textarea,
    FormControl,
    FormLabel,
    useToast,
    IconButton,
    Drawer,
    DrawerOverlay,
    DrawerContent,
    DrawerCloseButton,
    DrawerHeader,
    DrawerBody,
    DrawerFooter,
    useDisclosure,
    Stack,
    Divider,
} from "@chakra-ui/react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import {
    FaHeart,
    FaUsers,
    FaHandshake,
    FaShieldAlt,
    FaVideo,
    FaCalendarCheck,
    FaUserCheck,
    FaRing,
    FaBrain,
    FaCheckCircle,
    FaWhatsapp,
    FaPhoneAlt,
    FaQuestionCircle,
    FaNewspaper,
} from "react-icons/fa";
import { FiMenu, FiArrowRight, FiChevronRight, FiLogIn, FiUserPlus } from "react-icons/fi";
import Footer from "../components/Footer";
import LanguageSwitcher from "../components/LanguageSwitcher";
import TutorialVideoPlayer from "../components/TutorialVideoPlayer";
import BlogCard from "../components/BlogCard";
import SeoHead from "../components/SeoHead";
import { useLanguage } from "../context/LanguageContext";
import api from "../services/api";

export default function Home() {
    const toast = useToast();
    const { isOpen, onOpen, onClose } = useDisclosure();
    const { t } = useLanguage();

    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");
    let parsedUser = null;
    try {
        parsedUser = storedUser ? JSON.parse(storedUser) : null;
    } catch {
        parsedUser = null;
    }

    const isLoggedIn = Boolean(token && parsedUser);
    const dashboardPath =
        parsedUser?.role === "admin" ? "/admin/dashboard" : "/user/dashboard";

    const [settings, setSettings] = useState({
        sessionFee: 2000,
        remainingFreeSlots: 0,
        freeOfferEnabled: false,
    });

    const [inquiry, setInquiry] = useState({
        name: "",
        phone: "",
        email: "",
        message: "",
    });
    const [sendingInquiry, setSendingInquiry] = useState(false);
    const [blogs, setBlogs] = useState([]);

    useEffect(() => {
        api.get("/settings/public")
            .then((res) => {
                if (res.data) setSettings(res.data);
            })
            .catch(() => {});

        api.get("/blogs?limit=3")
            .then((res) => setBlogs(res.data?.blogs || []))
            .catch(() => {});
    }, []);

    const handleInquirySubmit = async (e) => {
        e.preventDefault();
        if (!inquiry.name.trim() || !inquiry.phone.trim() || !inquiry.message.trim()) {
            return toast({
                title: "Please fill name, phone number, and your message",
                status: "warning",
            });
        }

        try {
            setSendingInquiry(true);
            const res = await api.post("/settings/inquiry", inquiry);
            toast({
                title: "Inquiry Sent!",
                description: res.data.message,
                status: "success",
            });
            setInquiry({ name: "", phone: "", email: "", message: "" });
        } catch (err) {
            toast({
                title: "Could not send inquiry",
                description: err.response?.data?.message || "Please try WhatsApp.",
                status: "error",
            });
        } finally {
            setSendingInquiry(false);
        }
    };

    return (
        <Box bg="#F6FAF9" minH="100vh">
            <SeoHead
                title="Sarthi — Relationship Counselling & Emotional Guidance (Hindi & Gujarati)"
                description="Confidential relationship, marriage, family harmony, and personal stress counselling in Hindi & Gujarati. Book online Google Meet or Navsari office sessions with Adv. Pareshkumar Vatvecha."
            />
            {/* ================= NAVBAR ================= */}
            <Box
                bg="rgba(255, 255, 255, 0.85)"
                backdropFilter="saturate(180%) blur(16px)"
                px={{ base: 4, md: 10 }}
                py={{ base: 3, md: 3.5 }}
                boxShadow="0 4px 24px rgba(15, 23, 42, 0.05)"
                position="sticky"
                top="0"
                zIndex="1000"
                borderBottom="1px solid"
                borderColor="rgba(13, 148, 136, 0.12)"
            >
                <Flex maxW="7xl" mx="auto" align="center" justify="space-between" gap={2}>
                    <HStack spacing={2.5} minW={0}>
                        <Image
                            src="/sarthi-logo-new.jpeg"
                            alt="Sarthi Logo"
                            boxSize={{ base: "36px", md: "44px" }}
                            rounded="xl"
                            objectFit="cover"
                            flexShrink={0}
                        />
                        <Box minW={0}>
                            <Heading
                                fontSize={{ base: "xl", md: "22px" }}
                                color="brand.700"
                                fontFamily="'Playfair Display', serif"
                                lineHeight="1.1"
                                noOfLines={1}
                            >
                                {t("brandName")}
                            </Heading>
                            <Text
                                fontSize="11px"
                                color="gray.500"
                                fontWeight="500"
                                mt={0.5}
                                display={{ base: "none", sm: "block" }}
                                noOfLines={1}
                            >
                                {t("tagline")}
                            </Text>
                        </Box>
                    </HStack>

                    {/* Desktop Navigation */}
                    <HStack spacing={7} display={{ base: "none", md: "flex" }}>
                        <Text as="a" href="#services" fontSize="sm" fontWeight="600" color="gray.600" _hover={{ color: "brand.600" }}>
                            {t("services")}
                        </Text>
                        <Text as="a" href="#how-it-works" fontSize="sm" fontWeight="600" color="gray.600" _hover={{ color: "brand.600" }}>
                            {t("howItWorks")}
                        </Text>
                        <Text as="a" href="#founders" fontSize="sm" fontWeight="600" color="gray.600" _hover={{ color: "brand.600" }}>
                            {t("counsellors")}
                        </Text>
                        <Text as={Link} to="/blogs" fontSize="sm" fontWeight="600" color="gray.600" _hover={{ color: "brand.600" }}>
                            {t("blogsNav")}
                        </Text>
                        <Text as="a" href="#faq" fontSize="sm" fontWeight="600" color="gray.600" _hover={{ color: "brand.600" }}>
                            {t("faq")}
                        </Text>
                    </HStack>

                    <HStack spacing={2.5}>
                        <LanguageSwitcher size="xs" />

                        {/* Desktop Auth CTAs */}
                        <HStack spacing={3} display={{ base: "none", md: "flex" }}>
                            {isLoggedIn ? (
                                <Button
                                    as={Link}
                                    to={dashboardPath}
                                    variant="primary"
                                    borderRadius="full"
                                    px={6}
                                    size="sm"
                                >
                                    {t("goToDashboard")}
                                </Button>
                            ) : (
                                <>
                                    <Button
                                        as={Link}
                                        to="/login"
                                        variant="outline"
                                        colorScheme="teal"
                                        borderRadius="full"
                                        size="sm"
                                        px={5}
                                    >
                                        {t("login")}
                                    </Button>
                                    <Button
                                        as={Link}
                                        to="/register"
                                        variant="primary"
                                        borderRadius="full"
                                        size="sm"
                                        px={5}
                                    >
                                        {t("register")}
                                    </Button>
                                </>
                            )}
                        </HStack>

                        {/* Mobile Quick CTA Pill (hidden on extra-small screens to keep header spacious) */}
                        <Button
                            display={{ base: "none", sm: "inline-flex", md: "none" }}
                            as={Link}
                            to={isLoggedIn ? dashboardPath : "/register"}
                            size="xs"
                            variant="primary"
                            rounded="full"
                            px={3.5}
                            h="34px"
                            fontSize="xs"
                            flexShrink={0}
                        >
                            {isLoggedIn ? t("dashboard") : t("bookNow")}
                        </Button>

                        {/* Premium Mobile Menu Button */}
                        <IconButton
                            display={{ base: "flex", md: "none" }}
                            icon={<FiMenu size={19} />}
                            aria-label="Open menu"
                            onClick={onOpen}
                            w="36px"
                            h="36px"
                            rounded="xl"
                            bg="brand.50"
                            color="brand.700"
                            border="1px solid"
                            borderColor="teal.200"
                            flexShrink={0}
                            _hover={{ bg: "teal.100" }}
                            _active={{ transform: "scale(0.95)" }}
                        />
                    </HStack>
                </Flex>
            </Box>

            {/* Premium Mobile Drawer */}
            <Drawer isOpen={isOpen} placement="right" onClose={onClose} size="xs">
                <DrawerOverlay bg="blackAlpha.400" backdropFilter="blur(6px)" />
                <DrawerContent borderTopLeftRadius="2xl" borderBottomLeftRadius="2xl" overflow="hidden">
                    <DrawerCloseButton color="white" top={4} right={4} zIndex={2} />
                    <DrawerHeader
                        p={6}
                        bgGradient="linear(to-br, brand.600, brand.800)"
                        color="white"
                    >
                        <HStack spacing={3}>
                            <Image
                                src="/sarthi-logo-new.jpeg"
                                alt="Sarthi"
                                boxSize="44px"
                                rounded="xl"
                                border="2px solid rgba(255,255,255,0.4)"
                                objectFit="cover"
                            />
                            <Box>
                                <Text
                                    fontSize="xl"
                                    fontWeight="bold"
                                    fontFamily="'Playfair Display', serif"
                                    lineHeight="1.1"
                                >
                                    {t("brandName")}
                                </Text>
                                <Text fontSize="11px" color="teal.100" fontWeight="400" mt={0.5}>
                                    {t("gujTagline")}
                                </Text>
                            </Box>
                        </HStack>

                        {isLoggedIn && (
                            <Box
                                mt={4}
                                p={3}
                                rounded="xl"
                                bg="whiteAlpha.200"
                                backdropFilter="blur(8px)"
                            >
                                <Text fontSize="xs" color="teal.100">Signed in as</Text>
                                <Text fontSize="sm" fontWeight="700" noOfLines={1}>
                                    {parsedUser?.name}
                                </Text>
                            </Box>
                        )}
                    </DrawerHeader>

                    <DrawerBody px={4} py={5} bg="#F8FAFC">
                        <Text fontSize="10px" fontWeight="700" color="gray.400" letterSpacing="wider" px={2} mb={2.5}>
                            EXPLORE SARTHI
                        </Text>
                        <VStack align="stretch" spacing={2}>
                            <MobileNavItem
                                href="#services"
                                icon={FaHeart}
                                title={t("services")}
                                subtitle={t("servicesHeading")}
                                onClick={onClose}
                            />
                            <MobileNavItem
                                href="#how-it-works"
                                icon={FaCalendarCheck}
                                title={t("howItWorks")}
                                subtitle={t("howItWorksHeading")}
                                onClick={onClose}
                            />
                            <MobileNavItem
                                href="#founders"
                                icon={FaUsers}
                                title={t("counsellors")}
                                subtitle={t("foundersHeading")}
                                onClick={onClose}
                            />
                            <Flex
                                as={Link}
                                to="/blogs"
                                onClick={onClose}
                                align="center"
                                justify="space-between"
                                p={3}
                                bg="white"
                                rounded="xl"
                                border="1px solid"
                                borderColor="gray.100"
                                boxShadow="0 1px 4px rgba(15, 23, 42, 0.03)"
                                _hover={{ borderColor: "teal.200", bg: "teal.50" }}
                            >
                                <HStack spacing={3}>
                                    <Flex w={9} h={9} rounded="lg" bg="brand.50" color="brand.600" align="center" justify="center" flexShrink={0}>
                                        <Icon as={FaNewspaper} boxSize={4} />
                                    </Flex>
                                    <Box>
                                        <Text fontSize="sm" fontWeight="700" color="gray.800" lineHeight="1.2">
                                            {t("blogsNav")}
                                        </Text>
                                        <Text fontSize="11px" color="gray.500" noOfLines={1}>
                                            {t("blogsHeading")}
                                        </Text>
                                    </Box>
                                </HStack>
                                <Icon as={FiChevronRight} color="gray.400" />
                            </Flex>
                            <MobileNavItem
                                href="#faq"
                                icon={FaQuestionCircle}
                                title={t("faqs")}
                                subtitle={t("trustPrivate")}
                                onClick={onClose}
                            />
                            <MobileNavItem
                                href="#contact"
                                icon={FaPhoneAlt}
                                title={t("heroCtaCallback")}
                                subtitle={t("callbackSub")}
                                onClick={onClose}
                            />
                        </VStack>

                        <Divider my={5} />

                        <VStack align="stretch" spacing={2.5}>
                            {isLoggedIn ? (
                                <Button
                                    as={Link}
                                    to={dashboardPath}
                                    variant="primary"
                                    rounded="xl"
                                    size="md"
                                    rightIcon={<FiArrowRight />}
                                    onClick={onClose}
                                >
                                    {t("goToDashboard")}
                                </Button>
                            ) : (
                                <>
                                    <Button
                                        as={Link}
                                        to="/register"
                                        variant="primary"
                                        rounded="xl"
                                        size="md"
                                        leftIcon={<FiUserPlus />}
                                        onClick={onClose}
                                    >
                                        {t("createFreeAccount")}
                                    </Button>
                                    <Button
                                        as={Link}
                                        to="/login"
                                        variant="outline"
                                        colorScheme="teal"
                                        bg="white"
                                        rounded="xl"
                                        size="md"
                                        leftIcon={<FiLogIn />}
                                        onClick={onClose}
                                    >
                                        {t("login")}
                                    </Button>
                                </>
                            )}
                        </VStack>
                    </DrawerBody>

                    <DrawerFooter bg="white" borderTop="1px solid" borderColor="gray.100" p={4}>
                        <HStack w="full" spacing={2.5}>
                            <Button
                                as="a"
                                href="https://wa.me/919898537396"
                                target="_blank"
                                rel="noopener noreferrer"
                                flex="1"
                                size="sm"
                                bg="#25D366"
                                color="white"
                                rounded="xl"
                                leftIcon={<Icon as={FaWhatsapp} />}
                                _hover={{ bg: "#1EBE5D" }}
                            >
                                {t("whatsapp")}
                            </Button>
                            <Button
                                as="a"
                                href="tel:+919898537396"
                                flex="1"
                                size="sm"
                                variant="outline"
                                colorScheme="teal"
                                rounded="xl"
                                leftIcon={<Icon as={FaPhoneAlt} />}
                            >
                                {t("callDesk")}
                            </Button>
                        </HStack>
                    </DrawerFooter>
                </DrawerContent>
            </Drawer>

            {/* ================= HERO SECTION ================= */}
            <Box
                position="relative"
                overflow="hidden"
                bgGradient="linear(to-br, #ECFDF5, #F6FAF9, #EFF6FF)"
                py={{ base: 12, md: 20 }}
            >
                <Container maxW="7xl" px={{ base: 5, md: 8 }}>
                    <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={{ base: 10, lg: 14 }} alignItems="center">
                        <VStack align="start" spacing={6}>
                            <HStack wrap="wrap" spacing={2}>
                                <Badge
                                    colorScheme="teal"
                                    px={3}
                                    py={1}
                                    rounded="full"
                                    fontSize="xs"
                                    textTransform="none"
                                >
                                    {t("heroBadge")}
                                </Badge>
                                {settings.freeOfferEnabled && settings.remainingFreeSlots > 0 && (
                                    <Badge
                                        colorScheme="orange"
                                        px={3}
                                        py={1}
                                        rounded="full"
                                        fontSize="xs"
                                        textTransform="none"
                                    >
                                        🎁 {settings.remainingFreeSlots} {t("freeSessionsBadgeSuffix")}
                                    </Badge>
                                )}
                            </HStack>

                            <Heading
                                fontSize={{ base: "3xl", md: "5xl" }}
                                lineHeight="1.15"
                                fontWeight="700"
                                color="gray.900"
                            >
                                {t("heroTitle1")}{" "}
                                <Text as="span" color="brand.600" fontFamily="'Playfair Display', serif">
                                    {t("heroTitle2")}
                                </Text>
                            </Heading>

                            <Text fontSize={{ base: "md", md: "lg" }} color="gray.600" lineHeight="1.7">
                                {t("heroDesc")}
                            </Text>

                            <Stack direction={{ base: "column", sm: "row" }} spacing={4} w={{ base: "full", sm: "auto" }}>
                                <Button
                                    as={Link}
                                    to={isLoggedIn ? "/user/book-slot" : "/register"}
                                    size="lg"
                                    variant="primary"
                                    borderRadius="full"
                                    px={8}
                                    rightIcon={<FiArrowRight />}
                                >
                                    {t("heroCtaBook")}
                                </Button>

                                <Button
                                    as="a"
                                    href="#contact"
                                    size="lg"
                                    variant="outline"
                                    colorScheme="teal"
                                    bg="white"
                                    borderRadius="full"
                                    px={7}
                                >
                                    {t("heroCtaCallback")}
                                </Button>
                            </Stack>

                            <SimpleGrid columns={{ base: 2, sm: 3 }} spacing={4} pt={2} w="full">
                                <HStack spacing={2}>
                                    <Icon as={FaShieldAlt} color="brand.600" />
                                    <Text fontSize="xs" fontWeight="600" color="gray.700">{t("trustPrivate")}</Text>
                                </HStack>
                                <HStack spacing={2}>
                                    <Icon as={FaVideo} color="brand.600" />
                                    <Text fontSize="xs" fontWeight="600" color="gray.700">{t("trustMeet")}</Text>
                                </HStack>
                                <HStack spacing={2}>
                                    <Icon as={FaCheckCircle} color="brand.600" />
                                    <Text fontSize="xs" fontWeight="600" color="gray.700">{t("trustLang")}</Text>
                                </HStack>
                            </SimpleGrid>
                        </VStack>

                        <Box position="relative">
                            <Box
                                position="absolute"
                                inset="-10px"
                                bgGradient="linear(to-tr, teal.200, blue.100)"
                                rounded="3xl"
                                transform="rotate(-2deg)"
                                opacity={0.5}
                            />
                            <Image
                                src="https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2"
                                alt="Happy Couple"
                                position="relative"
                                borderRadius="3xl"
                                boxShadow="2xl"
                                objectFit="cover"
                                w="100%"
                                h={{ base: "280px", sm: "360px", md: "440px" }}
                            />
                        </Box>
                    </SimpleGrid>
                </Container>
            </Box>

            {/* ================= SERVICES / ISSUES WE HELP WITH ================= */}
            <Box id="services" bg="white" py={{ base: 14, md: 20 }}>
                <Container maxW="7xl" px={{ base: 5, md: 8 }}>
                    <VStack spacing={3} textAlign="center" mb={12}>
                        <Badge colorScheme="teal" rounded="full" px={3} py={1}>{t("ourExpertise")}</Badge>
                        <Heading size={{ base: "lg", md: "xl" }}>{t("servicesHeading")}</Heading>
                        <Text maxW="2xl" color="gray.600" fontSize={{ base: "sm", md: "md" }}>
                            {t("servicesSub")}
                        </Text>
                    </VStack>

                    <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} spacing={6}>
                        <ServiceCard
                            icon={FaHeart}
                            title={t("svcPartnerTitle")}
                            text={t("svcPartnerDesc")}
                        />
                        <ServiceCard
                            icon={FaRing}
                            title={t("svcMarriageTitle")}
                            text={t("svcMarriageDesc")}
                        />
                        <ServiceCard
                            icon={FaUsers}
                            title={t("svcFamilyTitle")}
                            text={t("svcFamilyDesc")}
                        />
                        <ServiceCard
                            icon={FaBrain}
                            title={t("svcStressTitle")}
                            text={t("svcStressDesc")}
                        />
                    </SimpleGrid>
                </Container>
            </Box>

            {/* ================= HOW IT WORKS ================= */}
            <Box id="how-it-works" bg="#F6FAF9" py={{ base: 14, md: 20 }}>
                <Container maxW="6xl" px={{ base: 5, md: 8 }}>
                    <VStack spacing={3} textAlign="center" mb={12}>
                        <Badge colorScheme="teal" rounded="full" px={3} py={1}>{t("simpleProcess")}</Badge>
                        <Heading size={{ base: "lg", md: "xl" }}>{t("howItWorksHeading")}</Heading>
                        <Text color="gray.600" maxW="xl" fontSize={{ base: "sm", md: "md" }}>
                            {t("sessionFeeLabel")} <strong>₹{settings.sessionFee}</strong>
                            {settings.freeOfferEnabled && settings.remainingFreeSlots > 0
                                ? ` (${settings.remainingFreeSlots} ${t("freeSessionsBadgeSuffix")})`
                                : ""}
                        </Text>
                    </VStack>

                    <SimpleGrid columns={{ base: 1, md: 3 }} spacing={8}>
                        <StepCard
                            step="01"
                            icon={FaUserCheck}
                            title={t("step1Title")}
                            text={t("step1Desc")}
                        />
                        <StepCard
                            step="02"
                            icon={FaHandshake}
                            title={t("step2Title")}
                            text={t("step2Desc")}
                        />
                        <StepCard
                            step="03"
                            icon={FaCalendarCheck}
                            title={t("step3Title")}
                            text={t("step3Desc")}
                        />
                    </SimpleGrid>

                    {/* Interactive Walkthrough Player */}
                    <Box mt={{ base: 10, md: 14 }}>
                        <TutorialVideoPlayer />
                    </Box>
                </Container>
            </Box>

            {/* ================= FOUNDER & OWNER ================= */}
            <Box id="founders" bg="white" py={{ base: 14, md: 20 }}>
                <Container maxW="6xl" px={{ base: 5, md: 8 }}>
                    <VStack spacing={3} textAlign="center" mb={12}>
                        <Badge colorScheme="teal" rounded="full" px={3} py={1}>{t("leadership")}</Badge>
                        <Heading size={{ base: "lg", md: "xl" }}>{t("foundersHeading")}</Heading>
                    </VStack>

                    <VStack spacing={10}>
                        <Box
                            bg="#F6FAF9"
                            p={{ base: 6, md: 10 }}
                            rounded="3xl"
                            border="1px solid"
                            borderColor="teal.100"
                            w="full"
                        >
                            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={8} alignItems="center">
                                <Flex justify="center">
                                    <Avatar
                                        boxSize={{ base: "140px", md: "190px" }}
                                        name="Pareshkumar Vatvecha"
                                        src="person-images/paresh-image.jpeg"
                                        border="4px solid white"
                                        shadow="lg"
                                    />
                                </Flex>
                                <Box gridColumn={{ md: "span 2" }}>
                                    <Badge colorScheme="teal" mb={2}>{t("founderRole")}</Badge>
                                    <Heading size="lg" color="brand.700" mb={3}>
                                        {t("founderName")}
                                    </Heading>
                                    <Text color="gray.700" mb={3} lineHeight="1.7" fontSize={{ base: "sm", md: "md" }}>
                                        {t("founderBio1")}
                                    </Text>
                                    <Text color="gray.600" fontSize={{ base: "sm", md: "md" }} lineHeight="1.7">
                                        {t("founderBio2")}
                                    </Text>
                                </Box>
                            </SimpleGrid>
                        </Box>

                        <Box
                            bg="#F6FAF9"
                            p={{ base: 6, md: 10 }}
                            rounded="3xl"
                            border="1px solid"
                            borderColor="teal.100"
                            w="full"
                        >
                            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={8} alignItems="center">
                                <Flex justify="center">
                                    <Avatar
                                        boxSize={{ base: "140px", md: "190px" }}
                                        name="Vaishali Vatvecha"
                                        src="person-images/vaishali-image.jpeg"
                                        border="4px solid white"
                                        shadow="lg"
                                    />
                                </Flex>
                                <Box gridColumn={{ md: "span 2" }}>
                                    <Badge colorScheme="purple" mb={2}>{t("ownerRole")}</Badge>
                                    <Heading size="lg" color="brand.700" mb={3}>
                                        {t("ownerName")}
                                    </Heading>
                                    <Text color="gray.700" mb={3} lineHeight="1.7" fontSize={{ base: "sm", md: "md" }}>
                                        {t("ownerBio1")}
                                    </Text>
                                    <Text color="gray.600" fontSize={{ base: "sm", md: "md" }} lineHeight="1.7">
                                        {t("ownerBio2")}
                                    </Text>
                                </Box>
                            </SimpleGrid>
                        </Box>
                    </VStack>
                </Container>
            </Box>

            {/* ================= BLOGS SECTION ================= */}
            {blogs.length > 0 && (
                <Box id="blogs" bg="#F6FAF9" pt={{ base: 14, md: 20 }} pb={4}>
                    <Container maxW="7xl" px={{ base: 5, md: 8 }}>
                        <Flex
                            direction={{ base: "column", md: "row" }}
                            justify="space-between"
                            align={{ base: "start", md: "end" }}
                            gap={4}
                            mb={10}
                        >
                            <Box>
                                <Badge colorScheme="teal" rounded="full" px={3} py={1} mb={2}>
                                    {t("blogsBadge")}
                                </Badge>
                                <Heading size={{ base: "lg", md: "xl" }}>{t("blogsHeading")}</Heading>
                                <Text color="gray.600" fontSize={{ base: "sm", md: "md" }} mt={1.5} maxW="2xl">
                                    {t("blogsSub")}
                                </Text>
                            </Box>
                            <Button
                                as={Link}
                                to="/blogs"
                                variant="outline"
                                colorScheme="teal"
                                bg="white"
                                rounded="full"
                                rightIcon={<FiArrowRight />}
                                flexShrink={0}
                            >
                                {t("viewAllBlogs")}
                            </Button>
                        </Flex>

                        <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6}>
                            {blogs.map((blog) => (
                                <BlogCard key={blog._id} blog={blog} />
                            ))}
                        </SimpleGrid>
                    </Container>
                </Box>
            )}

            {/* ================= FAQ & CONTACT CALLBACK ================= */}
            <Box id="faq" bg="#F6FAF9" py={{ base: 14, md: 20 }}>
                <Container maxW="7xl" px={{ base: 5, md: 8 }}>
                    <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={12} alignItems="start">
                        {/* FAQs */}
                        <Box>
                            <Badge colorScheme="teal" rounded="full" px={3} py={1} mb={3}>{t("faq")}</Badge>
                            <Heading size="lg" mb={6}>{t("faqHeading")}</Heading>
                            <Accordion allowToggle bg="white" rounded="2xl" shadow="sm" border="1px solid" borderColor="gray.100">
                                <AccordionItem borderTop="none">
                                    <AccordionButton py={4} px={5}>
                                        <Box flex="1" textAlign="left" fontWeight="600">
                                            {t("faqQ1")}
                                        </Box>
                                        <AccordionIcon />
                                    </AccordionButton>
                                    <AccordionPanel pb={4} px={5} color="gray.600" fontSize="sm">
                                        {t("faqA1")}
                                    </AccordionPanel>
                                </AccordionItem>

                                <AccordionItem>
                                    <AccordionButton py={4} px={5}>
                                        <Box flex="1" textAlign="left" fontWeight="600">
                                            {t("faqQ2")}
                                        </Box>
                                        <AccordionIcon />
                                    </AccordionButton>
                                    <AccordionPanel pb={4} px={5} color="gray.600" fontSize="sm">
                                        {t("faqA2")}
                                    </AccordionPanel>
                                </AccordionItem>

                                <AccordionItem>
                                    <AccordionButton py={4} px={5}>
                                        <Box flex="1" textAlign="left" fontWeight="600">
                                            {t("faqQ3")}
                                        </Box>
                                        <AccordionIcon />
                                    </AccordionButton>
                                    <AccordionPanel pb={4} px={5} color="gray.600" fontSize="sm">
                                        {t("faqA3")}
                                    </AccordionPanel>
                                </AccordionItem>

                                <AccordionItem borderBottom="none">
                                    <AccordionButton py={4} px={5}>
                                        <Box flex="1" textAlign="left" fontWeight="600">
                                            {t("faqQ4")}
                                        </Box>
                                        <AccordionIcon />
                                    </AccordionButton>
                                    <AccordionPanel pb={4} px={5} color="gray.600" fontSize="sm">
                                        {t("faqA4")}
                                    </AccordionPanel>
                                </AccordionItem>
                            </Accordion>
                        </Box>

                        {/* Quick Callback Form */}
                        <Box
                            id="contact"
                            bg="white"
                            p={{ base: 6, md: 8 }}
                            rounded="3xl"
                            shadow="md"
                            border="1px solid"
                            borderColor="gray.100"
                        >
                            <Badge colorScheme="teal" rounded="full" px={3} py={1} mb={3}>{t("haveQuestion")}</Badge>
                            <Heading size="lg" mb={2}>{t("callbackHeading")}</Heading>
                            <Text color="gray.600" fontSize="sm" mb={6}>
                                {t("callbackSub")}
                            </Text>

                            <VStack as="form" onSubmit={handleInquirySubmit} spacing={4} align="stretch">
                                <FormControl isRequired>
                                    <FormLabel fontSize="sm">{t("fullName")}</FormLabel>
                                    <Input
                                        placeholder={t("fullName")}
                                        value={inquiry.name}
                                        onChange={(e) => setInquiry({ ...inquiry, name: e.target.value })}
                                    />
                                </FormControl>

                                <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={4}>
                                    <FormControl isRequired>
                                        <FormLabel fontSize="sm">{t("phoneWhatsapp")}</FormLabel>
                                        <Input
                                            placeholder="10-digit number"
                                            value={inquiry.phone}
                                            onChange={(e) => setInquiry({ ...inquiry, phone: e.target.value })}
                                        />
                                    </FormControl>

                                    <FormControl>
                                        <FormLabel fontSize="sm">{t("emailOptional")}</FormLabel>
                                        <Input
                                            type="email"
                                            placeholder="you@example.com"
                                            value={inquiry.email}
                                            onChange={(e) => setInquiry({ ...inquiry, email: e.target.value })}
                                        />
                                    </FormControl>
                                </SimpleGrid>

                                <FormControl isRequired>
                                    <FormLabel fontSize="sm">{t("howCanWeHelp")}</FormLabel>
                                    <Textarea
                                        rows={3}
                                        rounded="xl"
                                        placeholder={t("howCanWeHelp")}
                                        value={inquiry.message}
                                        onChange={(e) => setInquiry({ ...inquiry, message: e.target.value })}
                                    />
                                </FormControl>

                                <Button
                                    type="submit"
                                    variant="primary"
                                    size="lg"
                                    rounded="full"
                                    isLoading={sendingInquiry}
                                >
                                    {t("sendInquiry")}
                                </Button>
                            </VStack>
                        </Box>
                    </SimpleGrid>
                </Container>
            </Box>

            {/* ================= CTA SECTION ================= */}
            <Box
                bgGradient="linear(to-r, brand.600, brand.800)"
                py={{ base: 14, md: 18 }}
                color="white"
                textAlign="center"
                px={4}
            >
                <Container maxW="3xl">
                    <VStack spacing={5}>
                        <Heading size={{ base: "lg", md: "xl" }}>
                            {t("ctaHeading")}
                        </Heading>
                        <Text fontSize={{ base: "md", md: "lg" }} opacity="0.9">
                            {t("ctaSub")}
                        </Text>
                        <Button
                            as={Link}
                            to={isLoggedIn ? "/user/book-slot" : "/register"}
                            size="lg"
                            bg="white"
                            color="brand.700"
                            borderRadius="full"
                            px={8}
                            _hover={{ bg: "teal.50", transform: "translateY(-1px)" }}
                        >
                            {isLoggedIn ? t("heroCtaBook") : t("createFreeAccount")}
                        </Button>
                    </VStack>
                </Container>
            </Box>

            <Footer />
        </Box>
    );
}

const ServiceCard = ({ icon, title, text }) => (
    <Box
        bg="#F6FAF9"
        p={6}
        rounded="2xl"
        border="1px solid"
        borderColor="teal.100"
        transition="all 0.25s ease"
        _hover={{ transform: "translateY(-4px)", shadow: "md", bg: "white" }}
    >
        <Flex
            w={12}
            h={12}
            bg="teal.100"
            color="brand.700"
            rounded="xl"
            align="center"
            justify="center"
            mb={4}
        >
            <Icon as={icon} boxSize={5} />
        </Flex>
        <Heading size="sm" mb={2} color="gray.800">{title}</Heading>
        <Text fontSize="sm" color="gray.600" lineHeight="1.6">{text}</Text>
    </Box>
);

const StepCard = ({ step, icon, title, text }) => (
    <Box
        bg="white"
        p={7}
        rounded="2xl"
        shadow="sm"
        border="1px solid"
        borderColor="gray.100"
        position="relative"
    >
        <HStack justify="space-between" mb={4}>
            <Flex
                w={11}
                h={11}
                bg="brand.50"
                color="brand.600"
                rounded="xl"
                align="center"
                justify="center"
            >
                <Icon as={icon} boxSize={5} />
            </Flex>
            <Text fontSize="2xl" fontWeight="800" color="teal.100">
                {step}
            </Text>
        </HStack>
        <Heading size="sm" mb={2}>{title}</Heading>
        <Text fontSize="sm" color="gray.600" lineHeight="1.6">{text}</Text>
    </Box>
);

const MobileNavItem = ({ href, icon, title, subtitle, onClick }) => (
    <Flex
        as="a"
        href={href}
        onClick={onClick}
        align="center"
        justify="space-between"
        p={3}
        bg="white"
        rounded="xl"
        border="1px solid"
        borderColor="gray.100"
        boxShadow="0 1px 4px rgba(15, 23, 42, 0.03)"
        transition="all 0.2s ease"
        _hover={{ borderColor: "teal.200", bg: "teal.50" }}
        _active={{ transform: "scale(0.98)" }}
    >
        <HStack spacing={3}>
            <Flex
                w={9}
                h={9}
                rounded="lg"
                bg="brand.50"
                color="brand.600"
                align="center"
                justify="center"
                flexShrink={0}
            >
                <Icon as={icon} boxSize={4} />
            </Flex>
            <Box>
                <Text fontSize="sm" fontWeight="700" color="gray.800" lineHeight="1.2">
                    {title}
                </Text>
                <Text fontSize="11px" color="gray.500">
                    {subtitle}
                </Text>
            </Box>
        </HStack>
        <Icon as={FiChevronRight} color="gray.400" />
    </Flex>
);
