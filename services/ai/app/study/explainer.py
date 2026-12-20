from typing import List, Dict, Any

class StudyModeExplainer:
    @staticmethod
    def explain_equation(equation_name: str) -> Dict[str, Any]:
        """
        Provides intuitive, step-by-step mathematical breakdown for complex formulas.
        """
        eq_library = {
            "scaled_dot_product": {
                "formula": r"\text{Attention}(Q, K, V) = \text{softmax}\left(\frac{QK^T}{\sqrt{d_k}}\right)V",
                "components": [
                    {"term": "Q, K, V", "meaning": "Queries, Keys, and Values matrices projected from input embeddings."},
                    {"term": "QK^T", "meaning": "Computes pairwise inner product scores measuring alignment between every token pair."},
                    {"term": r"\sqrt{d_k}", "meaning": "Scaling factor preventing extremely large magnitudes which push softmax into vanishing gradient regions."},
                    {"term": r"\text{softmax}(\cdot)", "meaning": "Normalizes dot products into probability distribution summing to 1 across rows."},
                    {"term": r"(\cdot)V", "meaning": "Weighted summation of value vectors according to computed attention probabilities."}
                ],
                "intuition": "Think of Q as a search query in a library, K as the book index cards, and V as the actual book contents. The dot product checks relevance, and softmax gives a weighted blend of relevant contents."
            },
            "multi_head": {
                "formula": r"\text{MultiHead}(Q, K, V) = \text{Concat}(\text{head}_1, \dots, \text{head}_h)W^O",
                "components": [
                    {"term": "h", "meaning": "Number of parallel attention heads (e.g., 8)."},
                    {"term": r"\text{head}_i", "meaning": r"Individual attention function on linearly projected subspaces: \text{Attention}(Q W_i^Q, K W_i^K, V W_i^V)."},
                    {"term": "W^O", "meaning": "Final linear projection matrix combining all concatenated head outputs."}
                ],
                "intuition": "Allows the model to attend simultaneously to syntactic structure, semantic roles, and long-range dependencies across multiple distinct representation subspaces."
            }
        }

        key = "multi_head" if "multi" in equation_name.lower() else "scaled_dot_product"
        return eq_library.get(key, eq_library["scaled_dot_product"])

    @staticmethod
    def generate_viva_cards(title: str) -> List[Dict[str, Any]]:
        """
        Generates rigorous viva defense questions with evidence-based answers.
        """
        return [
            {
                "question": f"Why does {title} replace recurrent networks with attention?",
                "answer": "Recurrent architectures enforce sequential computation O(n) which impedes parallel GPU hardware acceleration. Attention allows parallel processing of all tokens in O(1) operations.",
                "difficulty": "Undergraduate / Graduate Core",
                "keyConcept": "Parallelizability & Computational Graph"
            },
            {
                "question": "What is the primary trade-off of self-attention concerning sequence length?",
                "answer": "Self-attention has quadratic O(n^2) computational and memory complexity with respect to sequence length n, making very long documents memory-intensive.",
                "difficulty": "Research Defense",
                "keyConcept": "Space-Time Complexity"
            },
            {
                "question": "Why is the scaling factor sqrt(d_k) essential in scaled dot-product attention?",
                "answer": "For large projection dimensions d_k, dot products grow large in magnitude, pushing softmax into regions with extremely small gradients. Dividing by sqrt(d_k) stabilizes variance.",
                "difficulty": "Mathematical Foundations",
                "keyConcept": "Gradient Stability"
            }
        ]
