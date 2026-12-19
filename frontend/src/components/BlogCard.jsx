import {
    Box,
    Heading,
    Text,
    Badge,
    HStack,
    VStack,
    Button,
    Image,
    Flex,
    Icon,
} from "@chakra-ui/react";
import { Link } from "react-router-dom";
import { FaArrowRight, FaEye, FaUser } from "react-icons/fa";
import ShareBlogMenu from "./ShareBlogMenu";
import { useLanguage } from "../context/LanguageContext";

const BlogCard = ({ blog }) => {
    const { t } = useLanguage();

    return (
        <Box
            bg="white"
            rounded="2xl"
            overflow="hidden"
            border="1px solid"
            borderColor="gray.100"
            shadow="sm"
            display="flex"
            flexDirection="column"
            transition="all 0.25s ease"
            _hover={{ transform: "translateY(-4px)", shadow: "md", borderColor: "teal.200" }}
        >
            {blog.coverImage ? (
                <Image
                    src={blog.coverImage}
                    alt={blog.title}
                    h="190px"
                    w="100%"
                    objectFit="cover"
                />
            ) : (
                <Flex
                    h="140px"
                    bgGradient="linear(to-br, brand.600, brand.800)"
                    px={5}
                    align="center"
                    justify="center"
                >
                    <Text
                        color="whiteAlpha.900"
                        fontFamily="'Playfair Display', serif"
                        fontSize="2xl"
                        fontWeight="700"
                        textAlign="center"
                    >
                        Sarthi Insights
                    </Text>
                </Flex>
            )}

            <VStack align="stretch" spacing={3} p={5} flex="1">
                <HStack justify="space-between" align="center">
                    <Badge colorScheme="teal" rounded="full" px={2.5} py={0.5} fontSize="10px">
                        {blog.category}
                    </Badge>
                    <HStack spacing={1} fontSize="11px" color="gray.400">
                        <Icon as={FaEye} />
                        <Text>{blog.views || 0}</Text>
                    </HStack>
                </HStack>

                <Heading
                    as={Link}
                    to={`/blogs/${blog.slug}`}
                    size="sm"
                    color="gray.800"
                    noOfLines={2}
                    lineHeight="1.35"
                    _hover={{ color: "brand.600" }}
                >
                    {blog.title}
                </Heading>

                <Text fontSize="sm" color="gray.600" noOfLines={3} lineHeight="1.6" flex="1">
                    {blog.excerpt}
                </Text>

                <HStack fontSize="11px" color="gray.500" spacing={2}>
                    <Icon as={FaUser} boxSize={2.5} />
                    <Text noOfLines={1}>{blog.authorName}</Text>
                    <Text>•</Text>
                    <Text flexShrink={0}>
                        {new Date(blog.createdAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                        })}
                    </Text>
                </HStack>

                <Flex justify="space-between" align="center" pt={2} borderTop="1px solid" borderColor="gray.100">
                    <Button
                        as={Link}
                        to={`/blogs/${blog.slug}`}
                        size="xs"
                        variant="ghost"
                        colorScheme="teal"
                        rightIcon={<Icon as={FaArrowRight} />}
                        px={1}
                    >
                        {t("readArticle")}
                    </Button>
                    <ShareBlogMenu blog={blog} size="xs" />
                </Flex>
            </VStack>
        </Box>
    );
};

export default BlogCard;
