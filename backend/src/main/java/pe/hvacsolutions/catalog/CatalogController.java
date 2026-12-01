package pe.hvacsolutions.catalog;

import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/catalog")
public class CatalogController {
    private final CatalogRepository repository;
    private final JdbcTemplate jdbc;

    public CatalogController(CatalogRepository repository, JdbcTemplate jdbc) {
        this.repository = repository;
        this.jdbc = jdbc;
    }

    public record CatalogResponse(Long id, ItemType type, String name, String sku,
                                  String summary, String category, String brand) {}

    @GetMapping
    public List<CatalogResponse> catalog() {
        return repository.findByCompanyIdAndActiveTrueOrderByIdAsc(1L).stream()
            .map(item -> new CatalogResponse(item.getId(), item.getType(), item.getName(),
                item.getSku(), item.getSummary(), item.getCategory(), item.getBrandName()))
            .toList();
    }

    // Marcas registradas por el administrador de HVAC Controls.
    // La lista publica no expone datos internos de otros modulos o empresas.
    @GetMapping("/brands")
    public List<String> brands() {
        return jdbc.queryForList(
            "SELECT name FROM brands WHERE company_id=? ORDER BY name", String.class, 1L);
    }
}
