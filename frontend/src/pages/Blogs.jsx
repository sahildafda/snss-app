import {
    Box,
    Container,
    Heading,
    Text,
    VStack,
    HStack,
    SimpleGrid,
    Button,
    Input,
    Badge,
    Flex,
    Image,
    Spinner,
    Center,
} from "@chakra-ui/react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import BlogCard from "../components/BlogCard";
import Footer from "../components/Footer";
import LanguageSwitcher from "../components/LanguageSwitcher";
import SeoHead from "../components/SeoHead";
import { useLanguage } from "../context/LanguageContext";

const CATEGORIES = ["All", "Relationship", "Marriage", "Family", "Stress & Healing", "Guidance"];

const Blogs = () => {
    const { t } = useLanguage();
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [category, setCategory] = useState("All");
    const [search, setSearch] = useState("");

    const token = localStorage.getItem("token");
    let parsedUser = null;
    try {
        const raw = localStorage.getItem("user");
        parsedUser = raw ? JSON.parse(raw) : null;
    } catch {
        parsedUser = null;
    }
    const isLoggedIn = Boolean(token && parsedUser);
    const dashboardPath =
        parsedUser?.role === "admin" ? "/admin/dashboard" : "/user/dashboard";

    useEffect(() => {
        api.get("/blogs")
            .then((res) => setBlogs(res.data.blogs || []))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return blogs.filter((b) => {
            const matchCat = category === "All" || b.category === category;
            const matchSearch =
                !q ||
                b.title?.toLowerCase().includes(q) ||
                b.excerpt?.toLowerCase().includes(q);
            return matchCat && matchSearch;
        });
    }, [blogs, category, search]);

    return (
        <Box bg="#F6FAF9" minH="100vh" display="flex" flexDirection="column">
            <SeoHead
                title="Relationship Insights & Counselling Blog — Sarthi"
                description="Read practical articles on relationships, marriage harmony, family communication, and emotional stress by Adv. Pareshkumar Vatvecha at Sarthi."
            />
            {/* Public Header */}
            <Box
                bg="rgba(255, 255, 255, 0.88)"
                backdropFilter="saturate(180%) blur(16px)"
                px={{ base: 4, md: 10 }}
                py={3.5}
                borderBottom="1px solid"
                borderColor="rgba(13, 148, 136, 0.12)"
                position="sticky"
                top={0}
                zIndex={1000}
            >
                <Flex maxW="7xl" mx="auto" align="center" justify="space-between" gap={2}>
                    <HStack as={Link} to="/home" spacing={2.5} _hover={{ textDecoration: "none" }}>
                        <Image
                            src="/sarthi-logo-new.jpeg"
                            alt="Sarthi"
                            boxSize={{ base: "36px", md: "42px" }}
                            rounded="xl"
                            objectFit="cover"
                        />
                        <Heading fontSize={{ base: "xl", md: "22px" }} color="brand.700" fontFamily="'Playfair Display', serif">
                            {t("brandName")}
                        </Heading>
                    </HStack>

                    <HStack spacing={2.5}>
                        <LanguageSwitcher size="xs" />
                        <Button as={Link} to="/home" size="xs" variant="ghost" rounded="full">
                            {t("home")}
                        </Button>
                        <Button
                            as={Link}
                            to={isLoggedIn ? dashboardPath : "/login"}
                            size="xs"
                            variant="primary"
                            rounded="full"
                            px={4}
                        >
                            {isLoggedIn ? t("dashboard") : t("login")}
                        </Button>
                    </HStack>
                </Flex>
            </Box>

            <Box flex="1" py={{ base: 10, md: 14 }}>
                <Container maxW="7xl" px={{ base: 4, md: 8 }}>
                    <VStack spacing={3} textAlign="center" mb={10}>
                        <Badge colorScheme="teal" rounded="full" px={3} py={1}>
                            {t("blogsBadge")}
                        </Badge>
                        <Heading size={{ base: "lg", md: "xl" }}>{t("blogsHeading")}</Heading>
                        <Text color="gray.600" maxW="2xl" fontSize={{ base: "sm", md: "md" }}>
                            {t("blogsSub")}
                        </Text>
                    </VStack>

                    {/* Filters */}
                    <VStack spacing={4} mb={8} bg="white" p={4} rounded="2xl" shadow="sm" border="1px solid" borderColor="gray.100">
                        <HStack wrap="wrap" gap={2} w="full">
                            {CATEGORIES.map((cat) => (
                                <Button
                                    key={cat}
                                    size="xs"
                                    rounded="full"
                                    variant={category === cat ? "primary" : "outline"}
                                    onClick={() => setCategory(cat)}
                                >
                                    {cat}
                                </Button>
                            ))}
                        </HStack>
                        <Input
                            placeholder="Search articles..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </VStack>

                    {loading ? (
                        <Center py={16}>
                            <Spinner size="lg" color="brand.500" />
                        </Center>
                    ) : filtered.length === 0 ? (
                        <Box bg="white" p={12} rounded="2xl" textAlign="center" shadow="sm">
                            <Text color="gray.500">No articles found.</Text>
                        </Box>
                    ) : (
                        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
                            {filtered.map((b) => (
                                <BlogCard key={b._id} blog={b} />
                            ))}
                        </SimpleGrid>
                    )}
                </Container>
            </Box>

            <Footer />
        </Box>
    );
};

export default Blogs;
