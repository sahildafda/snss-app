import {
    Box,
    Container,
    Heading,
    Text,
    VStack,
    HStack,
    Button,
    Badge,
    Flex,
    Image,
    Spinner,
    Center,
    Divider,
    Icon,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FaArrowLeft, FaEye, FaUser, FaCalendarAlt } from "react-icons/fa";
import api from "../services/api";
import { ShareBar } from "../components/ShareBlogMenu";
import Footer from "../components/Footer";
import LanguageSwitcher from "../components/LanguageSwitcher";
import SeoHead from "../components/SeoHead";
import { useLanguage } from "../context/LanguageContext";

const BlogDetail = () => {
    const { slug } = useParams();
    const { t } = useLanguage();
    const [blog, setBlog] = useState(null);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);

    const token = localStorage.getItem("token");
    const isLoggedIn = Boolean(token);

    useEffect(() => {
        api.get(`/blogs/${slug}`)
            .then((res) => setBlog(res.data.blog))
            .catch(() => setNotFound(true))
            .finally(() => setLoading(false));
    }, [slug]);

    return (
        <Box bg="#F6FAF9" minH="100vh" display="flex" flexDirection="column">
            {blog && (
                <SeoHead
                    title={`${blog.title} — Sarthi Blog`}
                    description={blog.excerpt}
                    image={blog.coverImage || "/sarthi-logo-new.jpeg"}
                    type="article"
                    keywords={`${blog.category}, relationship counselling, Sarthi, ${blog.authorName}`}
                    jsonLd={{
                        "@context": "https://schema.org",
                        "@type": "Article",
                        headline: blog.title,
                        description: blog.excerpt,
                        author: {
                            "@type": "Person",
                            name: blog.authorName || "Adv. Pareshkumar Vatvecha",
                        },
                        publisher: {
                            "@type": "Organization",
                            name: "Sarthi (Sambandho na Sangharsh no Sarthi)",
                        },
                        datePublished: blog.createdAt,
                        dateModified: blog.updatedAt || blog.createdAt,
                    }}
                />
            )}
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
                        <Button as={Link} to="/blogs" size="xs" variant="ghost" rounded="full">
                            {t("blogsNav")}
                        </Button>
                        <Button
                            as={Link}
                            to={isLoggedIn ? "/user/book-slot" : "/register"}
                            size="xs"
                            variant="primary"
                            rounded="full"
                            px={4}
                        >
                            {t("bookNow")}
                        </Button>
                    </HStack>
                </Flex>
            </Box>

            <Box flex="1" py={{ base: 8, md: 12 }}>
                <Container maxW="4xl" px={{ base: 4, md: 8 }}>
                    <Button
                        as={Link}
                        to="/blogs"
                        size="sm"
                        variant="ghost"
                        leftIcon={<Icon as={FaArrowLeft} />}
                        mb={5}
                        color="brand.700"
                    >
                        {t("viewAllBlogs")}
                    </Button>

                    {loading ? (
                        <Center py={20}>
                            <Spinner size="xl" color="brand.500" />
                        </Center>
                    ) : notFound || !blog ? (
                        <Box bg="white" p={10} rounded="3xl" textAlign="center" shadow="sm">
                            <Heading size="md" mb={2}>Article Not Found</Heading>
                            <Text color="gray.500" mb={5}>
                                This article may have been moved or unpublished.
                            </Text>
                            <Button as={Link} to="/blogs" variant="primary" rounded="full">
                                {t("viewAllBlogs")}
                            </Button>
                        </Box>
                    ) : (
                        <VStack spacing={8} align="stretch">
                            <Box
                                bg="white"
                                rounded="3xl"
                                overflow="hidden"
                                shadow="md"
                                border="1px solid"
                                borderColor="gray.100"
                            >
                                {blog.coverImage && (
                                    <Image
                                        src={blog.coverImage}
                                        alt={blog.title}
                                        w="100%"
                                        maxH={{ base: "240px", md: "380px" }}
                                        objectFit="cover"
                                    />
                                )}

                                <Box p={{ base: 6, md: 10 }}>
                                    <Badge colorScheme="teal" rounded="full" px={3} py={1} mb={3}>
                                        {blog.category}
                                    </Badge>

                                    <Heading size={{ base: "lg", md: "2xl" }} color="gray.900" lineHeight="1.25" mb={4}>
                                        {blog.title}
                                    </Heading>

                                    <HStack wrap="wrap" spacing={4} fontSize="xs" color="gray.500" mb={6}>
                                        <HStack spacing={1.5}>
                                            <Icon as={FaUser} />
                                            <Text fontWeight="600" color="gray.700">{blog.authorName}</Text>
                                        </HStack>
                                        <HStack spacing={1.5}>
                                            <Icon as={FaCalendarAlt} />
                                            <Text>
                                                {new Date(blog.createdAt).toLocaleDateString("en-IN", {
                                                    day: "2-digit",
                                                    month: "long",
                                                    year: "numeric",
                                                })}
                                            </Text>
                                        </HStack>
                                        <HStack spacing={1.5}>
                                            <Icon as={FaEye} />
                                            <Text>{blog.views || 0} views</Text>
                                        </HStack>
                                    </HStack>

                                    <Box bg="teal.50" p={4} rounded="2xl" mb={6} borderLeft="4px solid" borderColor="brand.500">
                                        <Text fontSize={{ base: "sm", md: "md" }} color="brand.900" fontWeight="500">
                                            {blog.excerpt}
                                        </Text>
                                    </Box>

                                    <Text
                                        fontSize={{ base: "md", md: "lg" }}
                                        color="gray.700"
                                        lineHeight="1.9"
                                        whiteSpace="pre-line"
                                    >
                                        {blog.content}
                                    </Text>

                                    <Divider my={8} />

                                    {/* SHARE & PROMOTE BOX */}
                                    <Box bg="#F8FAFC" p={5} rounded="2xl" border="1px solid" borderColor="gray.200">
                                        <Text fontSize="sm" fontWeight="700" color="gray.800" mb={1}>
                                            Found this helpful? Share it to support others!
                                        </Text>
                                        <Text fontSize="xs" color="gray.500" mb={4}>
                                            Share this Sarthi article with friends, family, or groups on WhatsApp & social media.
                                        </Text>
                                        <ShareBar blog={blog} />
                                    </Box>
                                </Box>
                            </Box>

                            {/* CONVERSION CTA */}
                            <Box
                                bgGradient="linear(to-r, brand.600, brand.800)"
                                color="white"
                                p={{ base: 6, md: 8 }}
                                rounded="3xl"
                                textAlign="center"
                            >
                                <Heading size="md" mb={2}>{t("ctaHeading")}</Heading>
                                <Text fontSize="sm" opacity={0.9} mb={5}>
                                    {t("ctaSub")}
                                </Text>
                                <Button
                                    as={Link}
                                    to={isLoggedIn ? "/user/book-slot" : "/register"}
                                    bg="white"
                                    color="brand.700"
                                    rounded="full"
                                    px={7}
                                    _hover={{ bg: "teal.50" }}
                                >
                                    {t("heroCtaBook")}
                                </Button>
                            </Box>
                        </VStack>
                    )}
                </Container>
            </Box>

            <Footer />
        </Box>
    );
};

export default BlogDetail;
