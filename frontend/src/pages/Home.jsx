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
} from "react-icons/fa";
import { FiMenu, FiArrowRight, FiChevronRight, FiLogIn, FiUserPlus } from "react-icons/fi";
import Footer from "../components/Footer";
import api from "../services/api";

export default function Home() {
    const toast = useToast();
    const { isOpen, onOpen, onClose } = useDisclosure();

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

    useEffect(() => {
        api.get("/settings/public")
            .then((res) => {
                if (res.data) setSettings(res.data);
            })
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
                <Flex maxW="7xl" mx="auto" align="center" justify="space-between">
                    <HStack spacing={3}>
                        <Image
                            src="/sarthi-logo-new.jpeg"
                            alt="Sarthi Logo"
                            boxSize={{ base: "38px", md: "44px" }}
                            rounded="xl"
                            objectFit="cover"
                        />
                        <Box>
                            <HStack spacing={1.5} align="center">
                                <Heading
                                    fontSize={{ base: "xl", md: "22px" }}
                                    color="brand.700"
                                    fontFamily="'Playfair Display', serif"
                                    lineHeight="1"
                                >
                                    Sarthi
                                </Heading>
                                <Badge
                                    display={{ base: "inline-flex", md: "none" }}
                                    colorScheme="teal"
                                    variant="subtle"
                                    fontSize="9px"
                                    px={1.5}
                                    py={0.5}
                                    rounded="full"
                                >
                                    Care
                                </Badge>
                            </HStack>
                            <Text
                                fontSize={{ base: "10px", md: "11px" }}
                                color="gray.500"
                                fontWeight="500"
                                mt={0.5}
                            >
                                Sambandho na Sangharsh no Sarthi
                            </Text>
                        </Box>
                    </HStack>

                    {/* Desktop Navigation */}
                    <HStack spacing={7} display={{ base: "none", md: "flex" }}>
                        <Text as="a" href="#services" fontSize="sm" fontWeight="600" color="gray.600" _hover={{ color: "brand.600" }}>
                            Services
                        </Text>
                        <Text as="a" href="#how-it-works" fontSize="sm" fontWeight="600" color="gray.600" _hover={{ color: "brand.600" }}>
                            How It Works
                        </Text>
                        <Text as="a" href="#founders" fontSize="sm" fontWeight="600" color="gray.600" _hover={{ color: "brand.600" }}>
                            Counsellors
                        </Text>
                        <Text as="a" href="#faq" fontSize="sm" fontWeight="600" color="gray.600" _hover={{ color: "brand.600" }}>
                            FAQ
                        </Text>
                    </HStack>

                    <HStack spacing={2.5}>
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
                                    Go to Dashboard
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
                                        Login
                                    </Button>
                                    <Button
                                        as={Link}
                                        to="/register"
                                        variant="primary"
                                        borderRadius="full"
                                        size="sm"
                                        px={5}
                                    >
                                        Register
                                    </Button>
                                </>
                            )}
                        </HStack>

                        {/* Mobile Quick CTA Pill */}
                        <Button
                            display={{ base: "inline-flex", md: "none" }}
                            as={Link}
                            to={isLoggedIn ? dashboardPath : "/register"}
                            size="xs"
                            variant="primary"
                            rounded="full"
                            px={3.5}
                            h="36px"
                            fontSize="xs"
                        >
                            {isLoggedIn ? "Dashboard" : "Book Now"}
                        </Button>

                        {/* Premium Mobile Menu Button */}
                        <IconButton
                            display={{ base: "flex", md: "none" }}
                            icon={<FiMenu size={19} />}
                            aria-label="Open menu"
                            onClick={onOpen}
                            w="38px"
                            h="38px"
                            rounded="xl"
                            bg="brand.50"
                            color="brand.700"
                            border="1px solid"
                            borderColor="teal.200"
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
                                    Sarthi
                                </Text>
                                <Text fontSize="11px" color="teal.100" fontWeight="400" mt={0.5}>
                                    સંબંધોમાં સમજૂતી, સંવાદ અને સહારો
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
                                title="Our Services"
                                subtitle="Partner, marriage & family"
                                onClick={onClose}
                            />
                            <MobileNavItem
                                href="#how-it-works"
                                icon={FaCalendarCheck}
                                title="How It Works"
                                subtitle="Simple 3-step booking"
                                onClick={onClose}
                            />
                            <MobileNavItem
                                href="#founders"
                                icon={FaUsers}
                                title="Counsellors"
                                subtitle="Meet our founders"
                                onClick={onClose}
                            />
                            <MobileNavItem
                                href="#faq"
                                icon={FaQuestionCircle}
                                title="FAQs"
                                subtitle="Confidentiality & modes"
                                onClick={onClose}
                            />
                            <MobileNavItem
                                href="#contact"
                                icon={FaPhoneAlt}
                                title="Request Callback"
                                subtitle="Ask a quick question"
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
                                    Go to Dashboard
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
                                        Create Free Account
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
                                        Client Login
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
                                WhatsApp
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
                                Call Desk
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
                                    100% Confidential & Judgement-Free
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
                                        🎁 {settings.remainingFreeSlots} Free Intro Sessions Left
                                    </Badge>
                                )}
                            </HStack>

                            <Heading
                                fontSize={{ base: "3xl", md: "5xl" }}
                                lineHeight="1.15"
                                fontWeight="700"
                                color="gray.900"
                            >
                                Strengthening Relationships with{" "}
                                <Text as="span" color="brand.600" fontFamily="'Playfair Display', serif">
                                    Care & Clarity
                                </Text>
                            </Heading>

                            <Text fontSize={{ base: "md", md: "lg" }} color="gray.600" lineHeight="1.7">
                                Sarthi (સંબંધોના સંઘર્ષનો સારથી) provides compassionate, structured relationship
                                counselling in <strong>Hindi & Gujarati</strong> — online via Google Meet or
                                in-person at Navsari.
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
                                    {isLoggedIn ? "Book a Session" : "Book Your Session"}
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
                                    Request Callback
                                </Button>
                            </Stack>

                            <SimpleGrid columns={{ base: 2, sm: 3 }} spacing={4} pt={2} w="full">
                                <HStack spacing={2}>
                                    <Icon as={FaShieldAlt} color="brand.600" />
                                    <Text fontSize="xs" fontWeight="600" color="gray.700">Private & Safe</Text>
                                </HStack>
                                <HStack spacing={2}>
                                    <Icon as={FaVideo} color="brand.600" />
                                    <Text fontSize="xs" fontWeight="600" color="gray.700">Google Meet & Offline</Text>
                                </HStack>
                                <HStack spacing={2}>
                                    <Icon as={FaCheckCircle} color="brand.600" />
                                    <Text fontSize="xs" fontWeight="600" color="gray.700">Hindi & Gujarati</Text>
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
                        <Badge colorScheme="teal" rounded="full" px={3} py={1}>OUR EXPERTISE</Badge>
                        <Heading size={{ base: "lg", md: "xl" }}>How Sarthi Can Help You</Heading>
                        <Text maxW="2xl" color="gray.600" fontSize={{ base: "sm", md: "md" }}>
                            Structured emotional support combined with practical guidance for couples, families, and individuals.
                        </Text>
                    </VStack>

                    <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} spacing={6}>
                        <ServiceCard
                            icon={FaHeart}
                            title="Partner & Relationship"
                            text="Rebuild trust, improve daily communication, and resolve recurring misunderstandings."
                        />
                        <ServiceCard
                            icon={FaRing}
                            title="Marriage Counselling"
                            text="Navigate marital conflict, expectations, and emotional distance with balanced mediation."
                        />
                        <ServiceCard
                            icon={FaUsers}
                            title="Family Harmony"
                            text="Constructive dialogue for multi-generational, parent-child, and in-law conflicts."
                        />
                        <ServiceCard
                            icon={FaBrain}
                            title="Personal Stress"
                            text="Overcome anxiety, emotional burnout, and relationship confusion in a safe space."
                        />
                    </SimpleGrid>
                </Container>
            </Box>

            {/* ================= HOW IT WORKS ================= */}
            <Box id="how-it-works" bg="#F6FAF9" py={{ base: 14, md: 20 }}>
                <Container maxW="6xl" px={{ base: 5, md: 8 }}>
                    <VStack spacing={3} textAlign="center" mb={12}>
                        <Badge colorScheme="teal" rounded="full" px={3} py={1}>SIMPLE 3-STEP PROCESS</Badge>
                        <Heading size={{ base: "lg", md: "xl" }}>How Booking Works</Heading>
                        <Text color="gray.600" maxW="xl" fontSize={{ base: "sm", md: "md" }}>
                            Session Fee: <strong>₹{settings.sessionFee}</strong>
                            {settings.freeOfferEnabled && settings.remainingFreeSlots > 0
                                ? ` (First-time offer: ${settings.remainingFreeSlots} free sessions remaining!)`
                                : ""}
                        </Text>
                    </VStack>

                    <SimpleGrid columns={{ base: 1, md: 3 }} spacing={8}>
                        <StepCard
                            step="01"
                            icon={FaUserCheck}
                            title="Submit Booking Request"
                            text="Create your account, share brief context about your concern, and choose Online or Offline mode."
                        />
                        <StepCard
                            step="02"
                            icon={FaHandshake}
                            title="Quick Verification"
                            text="Our team reviews your request and approves it promptly with an email confirmation."
                        />
                        <StepCard
                            step="03"
                            icon={FaCalendarCheck}
                            title="Pick Your Slot & Connect"
                            text="Select your preferred time right from your dashboard via Calendly and get your Google Meet link instantly."
                        />
                    </SimpleGrid>
                </Container>
            </Box>

            {/* ================= FOUNDER & OWNER ================= */}
            <Box id="founders" bg="white" py={{ base: 14, md: 20 }}>
                <Container maxW="6xl" px={{ base: 5, md: 8 }}>
                    <VStack spacing={3} textAlign="center" mb={12}>
                        <Badge colorScheme="teal" rounded="full" px={3} py={1}>LEADERSHIP</Badge>
                        <Heading size={{ base: "lg", md: "xl" }}>Meet the People Behind Sarthi</Heading>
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
                                    <Badge colorScheme="teal" mb={2}>Founder & Relationship Counsellor</Badge>
                                    <Heading size="lg" color="brand.700" mb={3}>
                                        Adv. Pareshkumar Vatvecha
                                    </Heading>
                                    <Text color="gray.700" mb={3} lineHeight="1.7" fontSize={{ base: "sm", md: "md" }}>
                                        With a deep understanding of human emotions and years of dedicated experience in relationship counselling, Adv. Pareshkumar Vatvecha blends legal insight, psychological understanding, and compassionate listening—creating a rare balance of structure and empathy.
                                    </Text>
                                    <Text color="gray.600" fontSize={{ base: "sm", md: "md" }} lineHeight="1.7">
                                        His mission through Sarthi is to provide a confidential, respectful, and solution-oriented space where individuals feel heard, understood, and empowered to rebuild trust and harmony.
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
                                    <Badge colorScheme="purple" mb={2}>Owner</Badge>
                                    <Heading size="lg" color="brand.700" mb={3}>
                                        Vaishali Vatvecha
                                    </Heading>
                                    <Text color="gray.700" mb={3} lineHeight="1.7" fontSize={{ base: "sm", md: "md" }}>
                                        Vaishali Vatvecha brings warmth, vision, and nurturing leadership to Sarthi. With a natural ability to connect with people emotionally, she ensures every individual feels welcomed, valued, and supported throughout their journey.
                                    </Text>
                                    <Text color="gray.600" fontSize={{ base: "sm", md: "md" }} lineHeight="1.7">
                                        She strongly believes guidance must be delivered with empathy—ensuring Sarthi remains a place of comfort, trust, and emotional strength.
                                    </Text>
                                </Box>
                            </SimpleGrid>
                        </Box>
                    </VStack>
                </Container>
            </Box>

            {/* ================= FAQ & CONTACT CALLBACK ================= */}
            <Box id="faq" bg="#F6FAF9" py={{ base: 14, md: 20 }}>
                <Container maxW="7xl" px={{ base: 5, md: 8 }}>
                    <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={12} alignItems="start">
                        {/* FAQs */}
                        <Box>
                            <Badge colorScheme="teal" rounded="full" px={3} py={1} mb={3}>FAQ</Badge>
                            <Heading size="lg" mb={6}>Frequently Asked Questions</Heading>
                            <Accordion allowToggle bg="white" rounded="2xl" shadow="sm" border="1px solid" borderColor="gray.100">
                                <AccordionItem borderTop="none">
                                    <AccordionButton py={4} px={5}>
                                        <Box flex="1" textAlign="left" fontWeight="600">
                                            Is my personal information and identity kept confidential?
                                        </Box>
                                        <AccordionIcon />
                                    </AccordionButton>
                                    <AccordionPanel pb={4} px={5} color="gray.600" fontSize="sm">
                                        Yes, 100%. All session discussions and identity verification details are strictly confidential and never shared with third parties.
                                    </AccordionPanel>
                                </AccordionItem>

                                <AccordionItem>
                                    <AccordionButton py={4} px={5}>
                                        <Box flex="1" textAlign="left" fontWeight="600">
                                            Which languages are sessions conducted in?
                                        </Box>
                                        <AccordionIcon />
                                    </AccordionButton>
                                    <AccordionPanel pb={4} px={5} color="gray.600" fontSize="sm">
                                        Counselling sessions are conducted in Hindi and Gujarati so you can express your feelings comfortably.
                                    </AccordionPanel>
                                </AccordionItem>

                                <AccordionItem>
                                    <AccordionButton py={4} px={5}>
                                        <Box flex="1" textAlign="left" fontWeight="600">
                                            How do Online sessions work?
                                        </Box>
                                        <AccordionIcon />
                                    </AccordionButton>
                                    <AccordionPanel pb={4} px={5} color="gray.600" fontSize="sm">
                                        Once your booking is approved, you can pick your convenient time slot right from your Dashboard and receive an automatic Google Meet link via email.
                                    </AccordionPanel>
                                </AccordionItem>

                                <AccordionItem borderBottom="none">
                                    <AccordionButton py={4} px={5}>
                                        <Box flex="1" textAlign="left" fontWeight="600">
                                            Where do Offline sessions take place?
                                        </Box>
                                        <AccordionIcon />
                                    </AccordionButton>
                                    <AccordionPanel pb={4} px={5} color="gray.600" fontSize="sm">
                                        In-person sessions are held at our Navsari office (32, Sundarvan Shopping Centre, Mafatlaal Mill Road, near Railway Station).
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
                            <Badge colorScheme="teal" rounded="full" px={3} py={1} mb={3}>HAVE A QUESTION?</Badge>
                            <Heading size="lg" mb={2}>Request a Callback</Heading>
                            <Text color="gray.600" fontSize="sm" mb={6}>
                                Not sure where to start? Leave your details and our team will reach out.
                            </Text>

                            <VStack as="form" onSubmit={handleInquirySubmit} spacing={4} align="stretch">
                                <FormControl isRequired>
                                    <FormLabel fontSize="sm">Full Name</FormLabel>
                                    <Input
                                        placeholder="Enter your name"
                                        value={inquiry.name}
                                        onChange={(e) => setInquiry({ ...inquiry, name: e.target.value })}
                                    />
                                </FormControl>

                                <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={4}>
                                    <FormControl isRequired>
                                        <FormLabel fontSize="sm">Phone / WhatsApp</FormLabel>
                                        <Input
                                            placeholder="10-digit number"
                                            value={inquiry.phone}
                                            onChange={(e) => setInquiry({ ...inquiry, phone: e.target.value })}
                                        />
                                    </FormControl>

                                    <FormControl>
                                        <FormLabel fontSize="sm">Email (Optional)</FormLabel>
                                        <Input
                                            type="email"
                                            placeholder="you@example.com"
                                            value={inquiry.email}
                                            onChange={(e) => setInquiry({ ...inquiry, email: e.target.value })}
                                        />
                                    </FormControl>
                                </SimpleGrid>

                                <FormControl isRequired>
                                    <FormLabel fontSize="sm">How can we help?</FormLabel>
                                    <Textarea
                                        rows={3}
                                        rounded="xl"
                                        placeholder="Briefly describe your question..."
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
                                    Send Inquiry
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
                            Ready to Take the First Step?
                        </Heading>
                        <Text fontSize={{ base: "md", md: "lg" }} opacity="0.9">
                            Every meaningful relationship deserves a chance to heal and grow.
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
                            {isLoggedIn ? "Book Your Session" : "Create Free Account"}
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
