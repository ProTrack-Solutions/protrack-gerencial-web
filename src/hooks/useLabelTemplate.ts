import { useQuery } from "@tanstack/react-query";
import { GetLabelTemplate } from "@/service/label.service";

export const LABEL_TEMPLATE_KEY = ["label-template"];

export const useLabelTemplate = () =>
  useQuery({
    queryKey: LABEL_TEMPLATE_KEY,
    queryFn: GetLabelTemplate,
    // A resposta leva o logo junto, então não vale rebuscar a cada foco
    refetchOnWindowFocus: false,
  });
