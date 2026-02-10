// components/OfferCard.jsx
import { Box, Button, Text, Badge, Flex } from "@chakra-ui/react";
import { Link } from "react-router-dom";

const OfferCard = () => {
    return (
        <Box
            bgGradient="linear(to-r, teal.50, blue.50)"
            p={8}
            rounded="2xl"
            border="1px solid"
            borderColor="teal.100"
        >
            <Badge colorScheme="teal" mb={3}>
                SEASONAL OFFER
            </Badge>

            <Text fontSize="2xl" fontWeight="bold" mb={2}>
                First 10 users get a free session!
            </Text>

            <Text color="gray.600" maxW="full">
                First 10 users will get free session with our top relationship counselor. Don't miss this chance to strengthen your bonds and find harmony in your relationships.
            </Text>

            <Flex mt={6}>
                <Button as={Link} to="/user/book-slot" colorScheme="teal" rounded="full" px={6}>
                    Claim Offer
                </Button>
            </Flex>
        </Box>
    );
};

export default OfferCard;
